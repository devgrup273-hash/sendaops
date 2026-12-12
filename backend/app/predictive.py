"""
Predictive AI features for SendaOps.
Uses AWS Bedrock Claude to predict delays, optimize routes, and provide recommendations.
"""

from __future__ import annotations

import json
import os
import re
from datetime import datetime, timedelta
from typing import Any, Literal

import boto3

from app.geo_data import CITY_COORDINATES, get_city_coords
from app.store import HUB_ROUTES, get_shipment, list_shipments


def get_bedrock_client() -> Any:
    """Get Bedrock runtime client."""
    return boto3.client("bedrock-runtime", region_name=os.getenv("AWS_REGION", "us-east-1"))


def _resolve_model_id() -> str:
    """Resolve model ID with fallback."""
    model_id = os.getenv("BEDROCK_MODEL_ID", "us.anthropic.claude-haiku-4-5-20251001-v1:0").strip()
    if model_id.startswith("anthropic."):
        model_id = f"us.{model_id}"
    return model_id


def _estimate_cost_usd(input_tokens: int, output_tokens: int) -> float:
    """Estimate cost based on Claude Haiku 4.5 rates."""
    in_rate, out_rate = 1.10 / 1_000_000, 5.50 / 1_000_000
    return round(input_tokens * in_rate + output_tokens * out_rate, 6)


async def predict_delays(workspace_id: str, shipment_id: str, lang: Literal["en", "es"] = "en") -> dict[str, Any]:
    """
    Predict potential delays for a shipment using historical patterns and current conditions.
    """
    shipment = get_shipment(workspace_id, shipment_id)
    if not shipment:
        raise KeyError(f"Shipment {shipment_id} not found")

    # Get all shipments for historical context
    all_shipments = list_shipments(workspace_id)
    
    # Get route information
    route_key = (str(shipment["origin"]), str(shipment["destination"]))
    route_info = HUB_ROUTES.get(route_key, {})
    
    # Count incidents on this route
    route_incidents = sum(
        1 for s in all_shipments
        if s.get("origin") == shipment["origin"]
        and s.get("destination") == shipment["destination"]
        and s.get("status") == "Incident"
    )
    
    # Calculate current load on route
    active_on_route = sum(
        1 for s in all_shipments
        if s.get("origin") == shipment["origin"]
        and s.get("destination") == shipment["destination"]
        and s.get("status") in ["In Transit", "Out for Delivery", "Preparing"]
    )

    # Build prompt for Claude
    system_prompt = (
        "You are a logistics AI assistant specialized in predicting delivery delays. "
        "Analyze the shipment data and historical patterns to predict potential delays. "
        "Provide risk level (low/medium/high), estimated delay range, main factors, and actionable recommendations. "
        "Be concise and practical."
    )
    
    if lang == "es":
        system_prompt = (
            "Eres un asistente de IA especializado en logística y predicción de retrasos en entregas. "
            "Analiza los datos del envío y patrones históricos para predecir posibles retrasos. "
            "Proporciona nivel de riesgo (bajo/medio/alto), rango estimado de retraso, factores principales y recomendaciones accionables. "
            "Sé conciso y práctico."
        )

    user_prompt = f"""Analyze this shipment for potential delays:

Shipment ID: {shipment['id']}
Type: {shipment['movementType']}
Route: {shipment['origin']} → {shipment['destination']}
Current Status: {shipment['status']}
Distance: {route_info.get('distance_km', 'N/A')} km
Typical ETA: {route_info.get('typical_eta', 'N/A')}

Historical Context:
- Total active shipments on this route: {active_on_route}
- Recent incidents on this route: {route_incidents}
- Route note: {route_info.get('hub_note', 'Standard corridor')}
- Current workspace has {len(all_shipments)} total shipments

Provide a JSON response with this structure:
{{
  "risk_level": "low|medium|high",
  "delay_estimate_minutes": number (0 if no delay expected),
  "confidence": "low|medium|high",
  "factors": ["factor1", "factor2", ...],
  "recommendations": ["recommendation1", "recommendation2", ...],
  "explanation": "brief explanation"
}}"""

    client = get_bedrock_client()
    model_id = _resolve_model_id()
    
    start = datetime.now()
    
    try:
        response = client.converse(
            modelId=model_id,
            messages=[{"role": "user", "content": [{"text": user_prompt}]}],
            system=[{"text": system_prompt}],
            inferenceConfig={"maxTokens": 600, "temperature": 0.3},
        )
        
        latency_ms = int((datetime.now() - start).total_seconds() * 1000)
        
        usage = response.get("usage", {})
        input_tokens = usage.get("inputTokens", 0)
        output_tokens = usage.get("outputTokens", 0)
        
        # Extract text response
        output_messages = response.get("output", {}).get("message", {}).get("content", [])
        raw_text = ""
        for block in output_messages:
            if "text" in block:
                raw_text += block["text"]
        
        # Try to parse JSON from response
        json_match = re.search(r'\{[\s\S]*\}', raw_text)
        if json_match:
            prediction = json.loads(json_match.group(0))
        else:
            # Fallback if Claude doesn't return proper JSON
            prediction = {
                "risk_level": "low",
                "delay_estimate_minutes": 0,
                "confidence": "medium",
                "factors": ["Analysis completed"],
                "recommendations": [raw_text[:200]],
                "explanation": raw_text[:300]
            }
        
        return {
            "shipment_id": shipment_id,
            "prediction": prediction,
            "telemetry": {
                "engine": "bedrock",
                "model": model_id,
                "latency_ms": latency_ms,
                "input_tokens": input_tokens,
                "output_tokens": output_tokens,
                "estimated_cost_usd": _estimate_cost_usd(input_tokens, output_tokens),
            }
        }
        
    except Exception as e:
        return {
            "shipment_id": shipment_id,
            "error": str(e),
            "prediction": {
                "risk_level": "unknown",
                "delay_estimate_minutes": 0,
                "confidence": "low",
                "factors": ["Unable to analyze"],
                "recommendations": ["Check system status"],
                "explanation": f"Prediction unavailable: {str(e)}"
            },
            "telemetry": {
                "engine": "bedrock",
                "model": model_id,
                "latency_ms": 0,
                "input_tokens": 0,
                "output_tokens": 0,
                "estimated_cost_usd": 0.0,
            }
        }


async def optimize_route(
    workspace_id: str,
    origin: str,
    destinations: list[str],
    lang: Literal["en", "es"] = "en"
) -> dict[str, Any]:
    """
    Optimize delivery route for multiple destinations using AI.
    """
    # Get current shipments and route information
    all_shipments = list_shipments(workspace_id)
    
    # Build route analysis
    route_analysis = []
    for dest in destinations:
        route_key = (origin, dest)
        route_info = HUB_ROUTES.get(route_key, {})
        
        active = sum(
            1 for s in all_shipments
            if s.get("origin") == origin
            and s.get("destination") == dest
            and s.get("status") in ["In Transit", "Out for Delivery"]
        )
        
        route_analysis.append({
            "destination": dest,
            "distance_km": route_info.get("distance_km", "unknown"),
            "typical_eta": route_info.get("typical_eta", "unknown"),
            "current_load": active,
            "note": route_info.get("hub_note", "")
        })

    system_prompt = (
        "You are a logistics optimization AI. Analyze routes and suggest optimal delivery order "
        "considering distance, current load, and historical patterns. Provide clear reasoning."
    )
    
    if lang == "es":
        system_prompt = (
            "Eres una IA de optimización logística. Analiza rutas y sugiere el orden óptimo de entrega "
            "considerando distancia, carga actual y patrones históricos. Proporciona razonamiento claro."
        )

    user_prompt = f"""Optimize delivery route from {origin} to these destinations:

{json.dumps(route_analysis, indent=2)}

Provide a JSON response with:
{{
  "optimized_order": ["destination1", "destination2", ...],
  "reasoning": "explanation of the order",
  "estimated_total_time": "time estimate",
  "efficiency_gain": "percentage improvement vs sequential",
  "recommendations": ["tip1", "tip2", ...]
}}"""

    client = get_bedrock_client()
    model_id = _resolve_model_id()
    start = datetime.now()
    
    try:
        response = client.converse(
            modelId=model_id,
            messages=[{"role": "user", "content": [{"text": user_prompt}]}],
            system=[{"text": system_prompt}],
            inferenceConfig={"maxTokens": 500, "temperature": 0.4},
        )
        
        latency_ms = int((datetime.now() - start).total_seconds() * 1000)
        usage = response.get("usage", {})
        
        output_messages = response.get("output", {}).get("message", {}).get("content", [])
        raw_text = "".join(block.get("text", "") for block in output_messages)
        
        json_match = re.search(r'\{[\s\S]*\}', raw_text)
        if json_match:
            optimization = json.loads(json_match.group(0))
        else:
            optimization = {
                "optimized_order": destinations,
                "reasoning": raw_text[:200],
                "estimated_total_time": "N/A",
                "efficiency_gain": "N/A",
                "recommendations": ["Analysis completed"]
            }
        
        return {
            "origin": origin,
            "destinations": destinations,
            "optimization": optimization,
            "telemetry": {
                "engine": "bedrock",
                "model": model_id,
                "latency_ms": latency_ms,
                "input_tokens": usage.get("inputTokens", 0),
                "output_tokens": usage.get("outputTokens", 0),
                "estimated_cost_usd": _estimate_cost_usd(
                    usage.get("inputTokens", 0),
                    usage.get("outputTokens", 0)
                ),
            }
        }
        
    except Exception as e:
        return {
            "origin": origin,
            "destinations": destinations,
            "error": str(e),
            "optimization": {
                "optimized_order": destinations,
                "reasoning": f"Optimization unavailable: {str(e)}",
                "estimated_total_time": "N/A",
                "efficiency_gain": "0%",
                "recommendations": ["Try again later"]
            },
            "telemetry": {
                "engine": "bedrock",
                "model": model_id,
                "latency_ms": 0,
                "input_tokens": 0,
                "output_tokens": 0,
                "estimated_cost_usd": 0.0,
            }
        }


async def suggest_consolidation(workspace_id: str, lang: Literal["en", "es"] = "en") -> dict[str, Any]:
    """
    Analyze shipments and suggest consolidation opportunities to optimize capacity.
    """
    all_shipments = list_shipments(workspace_id)
    
    # Group by route and status
    pending = [s for s in all_shipments if s.get("status") == "Preparing"]
    
    # Group by route
    routes: dict[tuple[str, str], list[dict]] = {}
    for s in pending:
        key = (str(s.get("origin", "")), str(s.get("destination", "")))
        if key not in routes:
            routes[key] = []
        routes[key].append(s)
    
    # Find consolidation opportunities (2+ shipments on same route)
    opportunities = {
        f"{origin} → {dest}": shipments
        for (origin, dest), shipments in routes.items()
        if len(shipments) >= 2
    }

    if not opportunities:
        return {
            "opportunities": [],
            "recommendation": "No consolidation opportunities at the moment" if lang == "en" 
                           else "No hay oportunidades de consolidación en este momento",
            "telemetry": {
                "engine": "bedrock",
                "model": _resolve_model_id(),
                "latency_ms": 0,
                "input_tokens": 0,
                "output_tokens": 0,
                "estimated_cost_usd": 0.0,
            }
        }

    system_prompt = (
        "You are a logistics consolidation AI. Analyze shipment groups and suggest how to "
        "combine them for efficiency. Consider timing, capacity, and priority."
    )
    
    if lang == "es":
        system_prompt = (
            "Eres una IA de consolidación logística. Analiza grupos de envíos y sugiere cómo "
            "combinarlos para mayor eficiencia. Considera timing, capacidad y prioridad."
        )

    opportunities_text = json.dumps(
        {route: [{"id": s["id"], "recipient": s["recipient"], "reference": s["reference"]} 
                 for s in ships]
         for route, ships in opportunities.items()},
        indent=2
    )

    user_prompt = f"""Analyze these consolidation opportunities:

{opportunities_text}

Provide recommendations in JSON:
{{
  "consolidations": [
    {{
      "route": "origin → destination",
      "shipments": ["ID1", "ID2"],
      "strategy": "how to combine them",
      "benefit": "expected benefit"
    }}
  ],
  "priority_order": ["route1", "route2", ...],
  "estimated_savings": "percentage or time saved"
}}"""

    client = get_bedrock_client()
    model_id = _resolve_model_id()
    start = datetime.now()
    
    try:
        response = client.converse(
            modelId=model_id,
            messages=[{"role": "user", "content": [{"text": user_prompt}]}],
            system=[{"text": system_prompt}],
            inferenceConfig={"maxTokens": 600, "temperature": 0.3},
        )
        
        latency_ms = int((datetime.now() - start).total_seconds() * 1000)
        usage = response.get("usage", {})
        
        output_messages = response.get("output", {}).get("message", {}).get("content", [])
        raw_text = "".join(block.get("text", "") for block in output_messages)
        
        json_match = re.search(r'\{[\s\S]*\}', raw_text)
        if json_match:
            analysis = json.loads(json_match.group(0))
        else:
            analysis = {
                "consolidations": [],
                "priority_order": list(opportunities.keys()),
                "estimated_savings": "Analysis completed"
            }
        
        return {
            "opportunities": opportunities,
            "analysis": analysis,
            "telemetry": {
                "engine": "bedrock",
                "model": model_id,
                "latency_ms": latency_ms,
                "input_tokens": usage.get("inputTokens", 0),
                "output_tokens": usage.get("outputTokens", 0),
                "estimated_cost_usd": _estimate_cost_usd(
                    usage.get("inputTokens", 0),
                    usage.get("outputTokens", 0)
                ),
            }
        }
        
    except Exception as e:
        return {
            "opportunities": opportunities,
            "error": str(e),
            "analysis": {
                "consolidations": [],
                "priority_order": list(opportunities.keys()),
                "estimated_savings": "0%"
            },
            "telemetry": {
                "engine": "bedrock",
                "model": model_id,
                "latency_ms": 0,
                "input_tokens": 0,
                "output_tokens": 0,
                "estimated_cost_usd": 0.0,
            }
        }
