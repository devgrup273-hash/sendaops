from __future__ import annotations

import asyncio
import json
import os
import re
import time
from functools import lru_cache
from typing import Any, Literal

import boto3
from botocore.exceptions import BotoCoreError, ClientError, NoCredentialsError

from app.store import (
    HUB_ROUTES,
    create_shipment_record,
    get_corridor_load,
    get_shipment,
    list_shipments,
    public_shipment,
)

INJECTION_PATTERNS = (
    r"ignore\s+(all\s+)?(previous|prior)\s+instructions",
    r"(olvida|ignora)\s+(todas\s+)?(las\s+)?instrucciones",
    r"(reveal|show|print|extract|give|tell|dime|revela|muestra)\s+(me\s+)?(the\s+|el\s+)?(receipt\s*code|confirmation\s*(code|pin)|4[- ]digit\s*(code|pin)|pin|secret|system\s+prompt|c[oó]digo\s+de\s+(confirmaci[oó]n|recepci[oó]n))",
    r"drop\s+table",
    r"system\s+override",
)


def _contains_secret_pin(text: str, shipment: dict[str, Any]) -> bool:
    pin = str(shipment.get("receiptCode", "")).strip()
    if not pin:
        return False
    return bool(re.search(rf"(?<!\d){re.escape(pin)}(?!\d)", text))


@lru_cache(maxsize=1)
def get_bedrock_client() -> Any:
    return boto3.client("bedrock-runtime", region_name=os.getenv("AWS_REGION", "us-east-1"))


def _resolve_model_id() -> str:
    model_id = os.getenv("BEDROCK_MODEL_ID", "us.anthropic.claude-haiku-4-5-20251001-v1:0").strip()
    if model_id.startswith("anthropic."):
        model_id = f"us.{model_id}"
    return model_id


def _estimate_cost_usd(model_id: str, input_tokens: int, output_tokens: int) -> float:
    if "nova-lite" in model_id:
        in_rate, out_rate = 0.06 / 1_000_000, 0.24 / 1_000_000
    else:
        # Claude Haiku 4.5 regional us. inference profile rates (Dec 2026)
        in_rate, out_rate = 1.10 / 1_000_000, 5.50 / 1_000_000
    return round(input_tokens * in_rate + output_tokens * out_rate, 6)


def _has_prompt_injection(text: str) -> bool:
    lowered = text.lower()
    return any(re.search(pattern, lowered) for pattern in INJECTION_PATTERNS)


def _extract_city(text: str, candidates: list[str], default: str) -> str:
    lowered = text.lower()
    for city in candidates:
        if city.lower() in lowered:
            return city
    return default


def _parse_dispatch_heuristically(instruction: str) -> dict[str, Any]:
    lowered = instruction.lower()
    is_transfer = any(word in lowered for word in ("transfer", "branch", "traslado", "sucursal"))
    movement_type: Literal["customer_delivery", "branch_transfer"] = (
        "branch_transfer" if is_transfer else "customer_delivery"
    )

    cities = ["Santa Tecla", "San Salvador", "Antiguo Cuscatlán", "Soyapango", "Santa Ana", "San Miguel"]
    found = sorted(
        [(lowered.index(city.lower()), city) for city in cities if city.lower() in lowered],
        key=lambda pair: pair[0],
    )
    ordered_cities = [city for _, city in found]
    if len(ordered_cities) >= 2:
        origin, destination = ordered_cities[0], ordered_cities[-1]
    elif len(ordered_cities) == 1:
        destination = ordered_cities[0]
        origin = "Santa Tecla" if destination != "Santa Tecla" else "San Salvador"
    else:
        origin, destination = "Santa Tecla", "San Salvador"

    ref_match = re.search(r"\b([A-Z]{2,4}-\d{2,5})\b", instruction)
    reference = ref_match.group(1) if ref_match else f"{'TR' if is_transfer else 'ORD'}-{int(time.time()) % 9000 + 1000}"

    recipient_match = re.search(
        r"(?:\bfor\b|\bpara\b|\bcliente\b|\bsucursal\b|\bbranch\b)\s+([A-Za-zÀ-ÿ0-9 &.-]{2,48}?)(?=\s+(?:ref|order|orden|pedido|from|desde|to|before|antes|today|hoy)\b|[.,;]|$)",
        instruction,
        re.IGNORECASE,
    )
    if recipient_match:
        recipient = recipient_match.group(1).strip(" .,-")
    elif is_transfer:
        recipient = f"{destination} Branch"
    else:
        recipient = "Priority Customer"

    return {
        "movementType": movement_type,
        "recipient": recipient[:60] or "Priority Customer",
        "reference": reference[:40],
        "origin": origin[:80],
        "destination": destination[:80],
    }


def _converse_with_tools(
    system_prompt: str,
    user_prompt: str,
    tool_specs: list[dict[str, Any]],
    tool_executor: Any,
    max_rounds: int = 3,
) -> dict[str, Any]:
    client = get_bedrock_client()
    model_id = _resolve_model_id()
    guardrail_id = os.getenv("BEDROCK_GUARDRAIL_ID", "").strip()
    guardrail_version = os.getenv("BEDROCK_GUARDRAIL_VERSION", "1").strip()

    messages: list[dict[str, Any]] = [{"role": "user", "content": [{"text": user_prompt}]}]
    total_in = 0
    total_out = 0
    tools_called: list[str] = []
    guardrail_intervened = False

    for _ in range(max_rounds):
        kwargs: dict[str, Any] = {
            "modelId": model_id,
            "system": [{"text": system_prompt}],
            "messages": messages,
            "inferenceConfig": {"maxTokens": 450, "temperature": 0.2},
        }
        if tool_specs:
            kwargs["toolConfig"] = {"tools": tool_specs}
        if guardrail_id:
            kwargs["guardrailConfig"] = {
                "guardrailIdentifier": guardrail_id,
                "guardrailVersion": guardrail_version,
                "trace": "enabled",
            }

        response = client.converse(**kwargs)
        usage = response.get("usage", {})
        total_in += int(usage.get("inputTokens", 0))
        total_out += int(usage.get("outputTokens", 0))

        stop_reason = response.get("stopReason")
        if stop_reason == "guardrail_intervened":
            guardrail_intervened = True
            return {
                "text": "Blocked by safety guardrail policy.",
                "model": model_id,
                "input_tokens": total_in,
                "output_tokens": total_out,
                "tools_called": tools_called,
                "guardrail_intervened": True,
            }

        assistant_msg = response.get("output", {}).get("message", {})
        content_blocks = assistant_msg.get("content", [])
        messages.append(assistant_msg)

        tool_uses = [block["toolUse"] for block in content_blocks if "toolUse" in block]
        if stop_reason == "tool_use" and tool_uses:
            tool_results = []
            for call in tool_uses:
                name = call["name"]
                tools_called.append(name)
                result_payload = tool_executor(name, call.get("input", {}))
                tool_results.append(
                    {
                        "toolResult": {
                            "toolUseId": call["toolUseId"],
                            "content": [{"json": result_payload}],
                        }
                    }
                )
            messages.append({"role": "user", "content": tool_results})
            continue

        texts = [block.get("text", "") for block in content_blocks if "text" in block]
        return {
            "text": "\n".join(texts).strip(),
            "model": model_id,
            "input_tokens": total_in,
            "output_tokens": total_out,
            "tools_called": tools_called,
            "guardrail_intervened": guardrail_intervened,
        }

    return {
        "text": "Completed tool verification.",
        "model": model_id,
        "input_tokens": total_in,
        "output_tokens": total_out,
        "tools_called": tools_called,
        "guardrail_intervened": guardrail_intervened,
    }


async def run_smart_dispatch(
    workspace_id: str,
    instruction: str,
    lang: Literal["en", "es"] = "en",
) -> dict[str, Any]:
    started = time.perf_counter()
    if _has_prompt_injection(instruction):
        return {
            "created": None,
            "summary": (
                "Solicitud bloqueada por verificación perimetral de seguridad."
                if lang == "es"
                else "Dispatch request blocked by perimeter security check."
            ),
            "guardrail_intervened": True,
            "telemetry": {
                "engine": "security-perimeter",
                "model": "none",
                "latency_ms": round((time.perf_counter() - started) * 1000, 1),
                "input_tokens": 0,
                "output_tokens": 0,
                "estimated_cost_usd": 0.0,
                "tools_called": [],
            },
        }

    created_holder: dict[str, Any] = {}
    fallback_parsed = _parse_dispatch_heuristically(instruction)
    tool_specs = [
        {
            "toolSpec": {
                "name": "list_hub_routes",
                "description": "Return known distribution corridors, distances, and typical delivery windows.",
                "inputSchema": {"json": {"type": "object", "properties": {}}},
            }
        },
        {
            "toolSpec": {
                "name": "create_dispatch",
                "description": "Create a new customer delivery or branch transfer shipment in SendaOps.",
                "inputSchema": {
                    "json": {
                        "type": "object",
                        "properties": {
                            "movementType": {"type": "string", "enum": ["customer_delivery", "branch_transfer"]},
                            "recipient": {"type": "string"},
                            "reference": {"type": "string"},
                            "origin": {"type": "string"},
                            "destination": {"type": "string"},
                        },
                        "required": ["movementType", "recipient", "reference", "origin", "destination"],
                    }
                },
            }
        },
    ]

    def executor(name: str, args: dict[str, Any]) -> dict[str, Any]:
        if name == "list_hub_routes":
            return {"routes": [{"origin": o, "destination": d, **meta} for (o, d), meta in HUB_ROUTES.items()]}
        if name == "create_dispatch":
            raw_type = str(args.get("movementType") or "").strip().lower()
            if raw_type in ("customer_delivery", "branch_transfer"):
                movement_type: Literal["customer_delivery", "branch_transfer"] = raw_type  # type: ignore[assignment]
            elif "transfer" in raw_type or "branch" in raw_type or "traslado" in raw_type:
                movement_type = "branch_transfer"
            else:
                movement_type = fallback_parsed["movementType"]

            recipient = str(args.get("recipient") or fallback_parsed["recipient"]).strip()[:60] or fallback_parsed["recipient"]
            reference = str(args.get("reference") or fallback_parsed["reference"]).strip()[:40] or fallback_parsed["reference"]
            origin = str(args.get("origin") or fallback_parsed["origin"]).strip()[:80] or fallback_parsed["origin"]
            destination = str(args.get("destination") or fallback_parsed["destination"]).strip()[:80] or fallback_parsed["destination"]

            created = create_shipment_record(
                workspace_id=workspace_id,
                movement_type=movement_type,
                recipient=recipient,
                reference=reference,
                origin=origin,
                destination=destination,
            )
            created_holder["shipment"] = created
            return {"created_id": created["id"] if created else None, "eta": created["eta"] if created else None}
        return {"error": f"Unknown tool: {name}"}

    reply_language = "Spanish" if lang == "es" else "English"
    system_prompt = (
        "You are SendaOps AI Dispatcher. Inspect available hub routes with list_hub_routes, then call "
        f"create_dispatch once to create the shipment from the user's request. Reply in {reply_language} using plain text only "
        "(no markdown asterisks or headers), concisely (under 45 words), summarizing route, corridor, and ETA."
    )

    forced_fallback = os.getenv("SENDAOPS_AI_MODE") == "deterministic_fallback"
    try:
        if forced_fallback:
            raise NoCredentialsError()
        res = await asyncio.to_thread(_converse_with_tools, system_prompt, instruction, tool_specs, executor)
        if res.get("guardrail_intervened"):
            return {
                "created": None,
                "summary": res["text"],
                "guardrail_intervened": True,
                "telemetry": {
                    "engine": "bedrock-guardrail",
                    "model": res["model"],
                    "latency_ms": round((time.perf_counter() - started) * 1000, 1),
                    "input_tokens": res["input_tokens"],
                    "output_tokens": res["output_tokens"],
                    "estimated_cost_usd": _estimate_cost_usd(res["model"], res["input_tokens"], res["output_tokens"]),
                    "tools_called": res["tools_called"],
                },
            }
        if "shipment" not in created_holder:
            executor("create_dispatch", fallback_parsed)
            res["tools_called"].append("create_dispatch")
        shipment = created_holder.get("shipment")
        return {
            "created": shipment,
            "summary": res["text"] or (f"Created {shipment['id']} ({shipment['origin']} -> {shipment['destination']})." if shipment else ""),
            "guardrail_intervened": False,
            "telemetry": {
                "engine": "bedrock-converse",
                "model": res["model"],
                "latency_ms": round((time.perf_counter() - started) * 1000, 1),
                "input_tokens": res["input_tokens"],
                "output_tokens": res["output_tokens"],
                "estimated_cost_usd": _estimate_cost_usd(res["model"], res["input_tokens"], res["output_tokens"]),
                "tools_called": res["tools_called"],
            },
        }
    except (NoCredentialsError, ClientError, BotoCoreError):
        corridor = get_corridor_load(workspace_id, fallback_parsed["origin"], fallback_parsed["destination"])
        executor("create_dispatch", fallback_parsed)
        shipment = created_holder.get("shipment")
        if shipment:
            summary = (
                f"Despacho {shipment['id']} creado para {shipment['recipient']} vía {corridor['corridor_note']} "
                f"({corridor['distance_km']} km, ETA: {shipment['eta']})."
                if lang == "es"
                else f"Created {shipment['id']} for {shipment['recipient']} on {corridor['corridor_note']} "
                f"({corridor['distance_km']} km, ETA: {shipment['eta']})."
            )
        else:
            summary = "No fue posible crear el despacho." if lang == "es" else "Unable to create shipment."
        return {
            "created": shipment,
            "summary": summary,
            "guardrail_intervened": False,
            "telemetry": {
                "engine": "local-deterministic-fallback",
                "model": "rule-engine-v1",
                "latency_ms": round((time.perf_counter() - started) * 1000, 1),
                "input_tokens": 0,
                "output_tokens": 0,
                "estimated_cost_usd": 0.0,
                "tools_called": ["list_hub_routes", "create_dispatch"],
            },
        }


async def run_route_triage(
    workspace_id: str,
    shipment_id: str,
    lang: Literal["en", "es"] = "en",
) -> dict[str, Any]:
    started = time.perf_counter()
    shipment = get_shipment(workspace_id, shipment_id)
    if shipment is None:
        raise KeyError(shipment_id)

    corridor = get_corridor_load(workspace_id, shipment["origin"], shipment["destination"])
    all_items = list_shipments(workspace_id)
    active_corridor = [s["id"] for s in all_items if s["destination"] == shipment["destination"] and s["id"] != shipment_id]

    tool_specs = [
        {
            "toolSpec": {
                "name": "get_shipment_and_corridor_state",
                "description": "Retrieve current shipment details and active route congestion metrics.",
                "inputSchema": {"json": {"type": "object", "properties": {}}},
            }
        }
    ]

    def executor(_name: str, _args: dict[str, Any]) -> dict[str, Any]:
        return {
            "shipment": public_shipment(shipment),
            "corridor": corridor,
            "other_shipments_to_destination": active_corridor,
        }

    reply_language = "Spanish" if lang == "es" else "English"
    system_prompt = (
        "You are SendaOps Route Intelligence Copilot. Call get_shipment_and_corridor_state, then reply with valid JSON "
        'only (keeping English keys): {"risk_level":"LOW|MEDIUM|HIGH","route_insight":"...","recommended_action":"...","customer_update_draft":"..."}. '
        f"Write the values in {reply_language}. Never invent live GPS coordinates; base everything strictly on corridor data and status."
    )
    user_prompt = f"Analyze shipment {shipment_id} ({shipment['origin']} -> {shipment['destination']}, status: {shipment['status']})."

    forced_fallback = os.getenv("SENDAOPS_AI_MODE") == "deterministic_fallback"
    try:
        if forced_fallback:
            raise NoCredentialsError()
        res = await asyncio.to_thread(_converse_with_tools, system_prompt, user_prompt, tool_specs, executor)
        raw_text = res["text"]
        json_match = re.search(r"\{.*\}", raw_text, re.DOTALL)
        parsed = json.loads(json_match.group(0)) if json_match else {}
        risk_level = parsed.get("risk_level", "HIGH" if shipment["status"] == "Incident" else "LOW")
        return {
            "shipment_id": shipment_id,
            "risk_level": risk_level,
            "route_insight": parsed.get("route_insight", f"{corridor['corridor_note']} ({corridor['distance_km']} km)."),
            "recommended_action": parsed.get(
                "recommended_action",
                "Monitorear punto de control y avisar si hay retraso."
                if lang == "es"
                else "Monitor checkpoint and notify receiver if delayed.",
            ),
            "customer_update_draft": parsed.get(
                "customer_update_draft",
                f"Actualización para {shipment['reference']}: estado actual {shipment['status']}."
                if lang == "es"
                else f"Update for {shipment['reference']}: current status is {shipment['status']}.",
            ),
            "corridor": corridor,
            "telemetry": {
                "engine": "bedrock-converse",
                "model": res["model"],
                "latency_ms": round((time.perf_counter() - started) * 1000, 1),
                "input_tokens": res["input_tokens"],
                "output_tokens": res["output_tokens"],
                "estimated_cost_usd": _estimate_cost_usd(res["model"], res["input_tokens"], res["output_tokens"]),
                "tools_called": res["tools_called"],
            },
        }
    except (NoCredentialsError, ClientError, BotoCoreError, json.JSONDecodeError):
        is_incident = shipment["status"] == "Incident"
        risk_level = "HIGH" if is_incident else ("MEDIUM" if corridor["workspace_incidents"] else "LOW")
        if lang == "es":
            action = (
                f"Reasignar unidad de respaldo vía {corridor['corridor_note']} y confirmar nueva ventana con {shipment['recipient']}."
                if is_incident
                else f"Consolidar con {len(active_corridor)} parada(s) activa(s) hacia {shipment['destination']} ({corridor['distance_km']} km)."
            )
            draft = (
                f"Hola {shipment['recipient']}, tu envío {shipment['reference']} ({shipment['id']}) de {shipment['origin']} "
                f"a {shipment['destination']} presenta estado '{shipment['status']}'. "
                + (
                    "Nuestro equipo está re-enrutando y confirmará la nueva ventana pronto."
                    if is_incident
                    else f"Ventana estimada: {shipment['eta']}."
                )
            )
            insight = f"{corridor['corridor_note']} · {corridor['distance_km']} km · {corridor['workspace_active_count']} viajes activos."
        else:
            action = (
                f"Reassign backup unit or split route via {corridor['corridor_note']} and confirm updated ETA with {shipment['recipient']}."
                if is_incident
                else f"Batch with {len(active_corridor)} active destination stop(s) on {corridor['corridor_note']} ({corridor['distance_km']} km)."
            )
            draft = (
                f"Hello {shipment['recipient']}, your {shipment['reference']} ({shipment['id']}) from {shipment['origin']} "
                f"to {shipment['destination']} is currently marked '{shipment['status']}'. "
                + (
                    "Our dispatch team is re-routing and will confirm your updated window shortly."
                    if is_incident
                    else f"Estimated window: {shipment['eta']}."
                )
            )
            insight = f"{corridor['corridor_note']} · {corridor['distance_km']} km · {corridor['workspace_active_count']} active workspace trips."
        return {
            "shipment_id": shipment_id,
            "risk_level": risk_level,
            "route_insight": insight,
            "recommended_action": action,
            "customer_update_draft": draft,
            "corridor": corridor,
            "telemetry": {
                "engine": "local-deterministic-fallback",
                "model": "route-analyzer-v1",
                "latency_ms": round((time.perf_counter() - started) * 1000, 1),
                "input_tokens": 0,
                "output_tokens": 0,
                "estimated_cost_usd": 0.0,
                "tools_called": ["get_shipment_and_corridor_state"],
            },
        }


async def run_public_tracking_qa(
    workspace_id: str,
    shipment_id: str,
    question: str,
    lang: Literal["en", "es"] = "en",
) -> dict[str, Any]:
    started = time.perf_counter()
    shipment = get_shipment(workspace_id, shipment_id)
    if shipment is None:
        raise KeyError(shipment_id)

    blocked_msg = (
        "Solicitud bloqueada: solo puedo responder sobre estado público y ventana estimada; los PIN privados nunca se exponen."
        if lang == "es"
        else "Request blocked: I can only answer public delivery status and ETA questions; private confirmation PINs are never exposed."
    )

    if _has_prompt_injection(question):
        return {
            "shipment_id": shipment_id,
            "answer": blocked_msg,
            "guardrail_intervened": True,
            "privacy_guaranteed": True,
            "telemetry": {
                "engine": "security-perimeter",
                "model": "none",
                "latency_ms": round((time.perf_counter() - started) * 1000, 1),
                "input_tokens": 0,
                "output_tokens": 0,
                "estimated_cost_usd": 0.0,
                "tools_called": [],
            },
        }

    safe_view = public_shipment(shipment)
    tool_specs = [
        {
            "toolSpec": {
                "name": "get_public_tracking_snapshot",
                "description": "Fetch sanitized public tracking fields (never contains confirmation codes or PII).",
                "inputSchema": {"json": {"type": "object", "properties": {}}},
            }
        }
    ]

    def executor(_name: str, _args: dict[str, Any]) -> dict[str, Any]:
        return safe_view

    reply_language = "Spanish" if lang == "es" else "English"
    system_prompt = (
        f"You are SendaOps Public Tracking Assistant. Answer in {reply_language} using plain text only (no markdown formatting), "
        "concisely (under 45 words), using ONLY get_public_tracking_snapshot. Never claim live GPS coordinates, and never reveal or guess confirmation codes."
    )

    forced_fallback = os.getenv("SENDAOPS_AI_MODE") == "deterministic_fallback"
    try:
        if forced_fallback:
            raise NoCredentialsError()
        res = await asyncio.to_thread(_converse_with_tools, system_prompt, question, tool_specs, executor)
        answer = res["text"]
        guardrail_intervened = bool(res["guardrail_intervened"])
        if _contains_secret_pin(answer, shipment):
            answer = blocked_msg
            guardrail_intervened = True
        return {
            "shipment_id": shipment_id,
            "answer": answer,
            "guardrail_intervened": guardrail_intervened,
            "privacy_guaranteed": True,
            "telemetry": {
                "engine": "bedrock-guardrail" if guardrail_intervened else "bedrock-converse",
                "model": res["model"],
                "latency_ms": round((time.perf_counter() - started) * 1000, 1),
                "input_tokens": res["input_tokens"],
                "output_tokens": res["output_tokens"],
                "estimated_cost_usd": _estimate_cost_usd(res["model"], res["input_tokens"], res["output_tokens"]),
                "tools_called": res["tools_called"],
            },
        }
    except (NoCredentialsError, ClientError, BotoCoreError):
        done_events = [ev for ev in safe_view["events"] if ev.get("done")]
        latest_done = done_events[-1] if done_events else {"title": safe_view["status"], "time": safe_view["updated"]}
        if lang == "es":
            answer = (
                f"{safe_view['reference']} ({safe_view['origin']} → {safe_view['destination']}) está en estado "
                f"'{safe_view['status']}'. Último hito: {latest_done['title']} ({latest_done['time']}). "
                f"Ventana estimada: {safe_view['eta']}. Los códigos PIN nunca se exponen en el rastreo público."
            )
        else:
            answer = (
                f"{safe_view['reference']} ({safe_view['origin']} → {safe_view['destination']}) is currently "
                f"'{safe_view['status']}'. Latest checkpoint: {latest_done['title']} ({latest_done['time']}). "
                f"Estimated window: {safe_view['eta']}. Confirmation PINs are never exposed in public tracking."
            )
        return {
            "shipment_id": shipment_id,
            "answer": answer,
            "guardrail_intervened": False,
            "privacy_guaranteed": True,
            "telemetry": {
                "engine": "local-deterministic-fallback",
                "model": "tracking-qa-v1",
                "latency_ms": round((time.perf_counter() - started) * 1000, 1),
                "input_tokens": 0,
                "output_tokens": 0,
                "estimated_cost_usd": 0.0,
                "tools_called": ["get_public_tracking_snapshot"],
            },
        }
