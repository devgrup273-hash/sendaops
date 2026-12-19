from __future__ import annotations

import hmac
import io
import os
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from typing import Literal
from urllib.parse import urlparse

import segno
from fastapi import Depends, FastAPI, Header, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from pydantic import BaseModel, ConfigDict, Field

from app.agent import run_public_tracking_qa, run_route_triage, run_smart_dispatch
from app.location import RouteCalculationError, calculate_route
from app.store import (
    MovementType,
    add_done_event,
    create_shipment_record,
    get_shipment,
    initialize_database,
    is_terminal,
    list_corridors,
    list_shipments,
    make_event,
    normalize_workspace_id,
    now_label,
    public_shipment,
    reset_workspace,
    save_shipment,
)


@asynccontextmanager
async def lifespan(_app: FastAPI) -> AsyncIterator[None]:
    initialize_database()
    yield


app = FastAPI(
    title="SendaOps API",
    version="0.3.0",
    description="Distribution dispatch, branch transfer, and Bedrock AI operations API.",
    lifespan=lifespan,
)

allowed_origins = [
    origin.strip()
    for origin in os.getenv(
        "SENDAOPS_ALLOWED_ORIGINS",
        "http://localhost:4200,http://127.0.0.1:4200,https://sendaops.amplify.app,https://sendaops-vfyf29.amplify.app",
    ).split(",")
    if origin.strip()
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type", "X-Workspace-Id"],
)


def get_workspace_id(
    ws: str | None = Query(default=None),
    x_workspace_id: str | None = Header(default=None, alias="X-Workspace-Id"),
) -> str:
    return normalize_workspace_id(ws or x_workspace_id)


def require_shipment(workspace_id: str, shipment_id: str) -> dict[str, object]:
    shipment = get_shipment(workspace_id, shipment_id)
    if shipment is None:
        raise HTTPException(status_code=404, detail="Shipment not found.")
    return shipment


class InputModel(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)


class CreateShipment(InputModel):
    movementType: MovementType
    recipient: str = Field(min_length=2, max_length=60)
    reference: str = Field(min_length=2, max_length=40)
    origin: str = Field(min_length=2, max_length=80)
    destination: str = Field(min_length=2, max_length=80)


class ConfirmReceipt(InputModel):
    receiptCode: str = Field(pattern=r"^\d{4}$")


class AgentDispatchRequest(InputModel):
    instruction: str = Field(min_length=5, max_length=500)
    lang: Literal["en", "es"] = "en"


class AgentTriageRequest(InputModel):
    shipmentId: str = Field(min_length=3, max_length=24)
    lang: Literal["en", "es"] = "en"


class TrackingAskRequest(InputModel):
    question: str = Field(min_length=3, max_length=400)
    lang: Literal["en", "es"] = "en"


@app.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok", "service": "sendaops-api", "version": "0.3.0"}


@app.get("/api/shipments")
def get_all_shipments(workspace_id: str = Depends(get_workspace_id)) -> list[dict[str, object]]:
    return list_shipments(workspace_id)


@app.get("/api/corridors")
def get_corridors(workspace_id: str = Depends(get_workspace_id)) -> list[dict[str, object]]:
    return list_corridors(workspace_id)


@app.post("/api/demo/reset")
def reset_demo_workspace(workspace_id: str = Depends(get_workspace_id)) -> list[dict[str, object]]:
    return reset_workspace(workspace_id)


@app.post("/api/shipments", status_code=201)
def create_shipment(payload: CreateShipment, workspace_id: str = Depends(get_workspace_id)) -> dict[str, object]:
    shipment = create_shipment_record(
        workspace_id=workspace_id,
        movement_type=payload.movementType,
        recipient=payload.recipient,
        reference=payload.reference,
        origin=payload.origin,
        destination=payload.destination,
    )
    if shipment is None:
        raise HTTPException(status_code=503, detail="Unable to generate a unique shipment reference.")
    return shipment


@app.post("/api/shipments/{shipment_id}/advance")
def advance_shipment(shipment_id: str, workspace_id: str = Depends(get_workspace_id)) -> dict[str, object]:
    shipment = require_shipment(workspace_id, shipment_id)
    if is_terminal(shipment):
        raise HTTPException(status_code=409, detail="Shipment is already completed.")

    previous_status = shipment["status"]
    if shipment["movementType"] == "branch_transfer":
        next_status = "In Transit" if previous_status in ("Preparing", "Incident") else "Received"
        title = (
            "Branch receipt"
            if next_status == "Received"
            else ("Transfer resumed" if previous_status == "Incident" else "En route to branch")
        )
        detail = (
            "Arrival confirmed in workspace demo"
            if next_status == "Received"
            else "Status update logged by dispatch"
        )
        terminal_label = "Received"
    else:
        next_status = {
            "Preparing": "In Transit",
            "In Transit": "Out for Delivery",
            "Out for Delivery": "Delivered",
            "Incident": "In Transit",
        }.get(str(previous_status), "In Transit")
        title = (
            "Delivery completed"
            if next_status == "Delivered"
            else ("Delivery resumed" if previous_status == "Incident" else next_status)
        )
        detail = (
            "Receipt confirmed in workspace demo"
            if next_status == "Delivered"
            else "Status update logged by dispatch"
        )
        terminal_label = "Delivered"

    time = now_label()
    shipment["status"] = next_status
    shipment["updated"] = "just now"
    if next_status == terminal_label:
        shipment["eta"] = f"{terminal_label} today · {time}"
    add_done_event(shipment, make_event(title, detail, time))
    save_shipment(workspace_id, shipment)
    return shipment


@app.post("/api/shipments/{shipment_id}/incident")
def report_incident(shipment_id: str, workspace_id: str = Depends(get_workspace_id)) -> dict[str, object]:
    shipment = require_shipment(workspace_id, shipment_id)
    if is_terminal(shipment):
        raise HTTPException(status_code=409, detail="Shipment is already completed.")
    time = now_label()
    shipment["status"] = "Incident"
    shipment["eta"] = "Update pending"
    shipment["updated"] = "just now"
    add_done_event(
        shipment,
        make_event(
            "Transfer incident" if shipment["movementType"] == "branch_transfer" else "Incident reported",
            "Route delay reported · updated ETA pending",
            time,
        ),
    )
    save_shipment(workspace_id, shipment)
    return shipment


@app.get("/api/tracking/{shipment_id}")
def get_public_tracking(shipment_id: str, workspace_id: str = Depends(get_workspace_id)) -> dict[str, object]:
    shipment = require_shipment(workspace_id, shipment_id)
    return public_shipment(shipment)


@app.get("/api/tracking/{shipment_id}/qr.svg")
def get_tracking_qr(
    shipment_id: str,
    target_url: str | None = Query(default=None, max_length=500),
    workspace_id: str = Depends(get_workspace_id),
) -> Response:
    require_shipment(workspace_id, shipment_id)
    safe_target = f"https://sendaops.demo/?tracking={shipment_id}"
    if target_url:
        parsed = urlparse(target_url)
        if parsed.scheme in ("http", "https") and parsed.netloc:
            safe_target = target_url
    qr = segno.make(safe_target, error="m")
    buffer = io.BytesIO()
    qr.save(buffer, kind="svg", scale=4, border=1, dark="#1f3425", light="#ffffff", xmldecl=False)
    return Response(content=buffer.getvalue(), media_type="image/svg+xml")


@app.post("/api/tracking/{shipment_id}/confirm")
def confirm_receipt(
    shipment_id: str,
    payload: ConfirmReceipt,
    workspace_id: str = Depends(get_workspace_id),
) -> dict[str, object]:
    shipment = require_shipment(workspace_id, shipment_id)
    can_confirm = (shipment["movementType"] == "customer_delivery" and shipment["status"] == "Out for Delivery") or (
        shipment["movementType"] == "branch_transfer" and shipment["status"] == "In Transit"
    )
    if not can_confirm:
        raise HTTPException(status_code=409, detail="Receipt cannot be confirmed yet for this status.")
    if not hmac.compare_digest(str(shipment["receiptCode"]), payload.receiptCode):
        raise HTTPException(status_code=400, detail="Confirmation code does not match.")

    time = now_label()
    is_transfer = shipment["movementType"] == "branch_transfer"
    completed_status = "Received" if is_transfer else "Delivered"
    shipment["status"] = completed_status
    shipment["updated"] = "just now"
    shipment["eta"] = f"{completed_status} today · {time}"
    add_done_event(
        shipment,
        make_event(
            "Confirmed at branch" if is_transfer else "Confirmed by recipient",
            "4-digit confirmation code accepted",
            time,
        ),
    )
    save_shipment(workspace_id, shipment)
    return public_shipment(shipment)


@app.post("/api/agent/dispatch")
async def agent_dispatch(
    payload: AgentDispatchRequest,
    workspace_id: str = Depends(get_workspace_id),
) -> dict[str, object]:
    return await run_smart_dispatch(workspace_id, payload.instruction, payload.lang)


@app.post("/api/agent/triage")
async def agent_triage(
    payload: AgentTriageRequest,
    workspace_id: str = Depends(get_workspace_id),
) -> dict[str, object]:
    try:
        return await run_route_triage(workspace_id, payload.shipmentId, payload.lang)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail="Shipment not found.") from exc


@app.post("/api/tracking/{shipment_id}/ask")
async def tracking_ask(
    shipment_id: str,
    payload: TrackingAskRequest,
    workspace_id: str = Depends(get_workspace_id),
) -> dict[str, object]:
    try:
        return await run_public_tracking_qa(workspace_id, shipment_id, payload.question, payload.lang)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail="Shipment not found.") from exc


@app.get("/api/map/data")
def get_map_data(workspace_id: str = Depends(get_workspace_id)) -> dict[str, object]:
    """
    Returns geographic data for the interactive map:
    - All shipments in transit with their origin/destination coordinates
    - City locations
    - Active routes
    """
    from app.geo_data import get_all_cities, get_city_coords

    shipments = list_shipments(workspace_id)
    active_shipments = [
        s for s in shipments if s["status"] in ("In Transit", "Out for Delivery", "Incident")
    ]

    # Build shipment markers with coordinates
    shipment_markers = []
    for shipment in active_shipments:
        origin_coords = get_city_coords(str(shipment["origin"]))
        dest_coords = get_city_coords(str(shipment["destination"]))

        if origin_coords and dest_coords:
            shipment_markers.append({
                "id": shipment["id"],
                "recipient": shipment["recipient"],
                "reference": shipment["reference"],
                "status": shipment["status"],
                "origin": {
                    "name": shipment["origin"],
                    "lat": origin_coords["lat"],
                    "lng": origin_coords["lng"],
                },
                "destination": {
                    "name": shipment["destination"],
                    "lat": dest_coords["lat"],
                    "lng": dest_coords["lng"],
                },
                "movementType": shipment["movementType"],
                "eta": shipment["eta"],
            })

    return {
        "shipments": shipment_markers,
        "cities": get_all_cities(),
        "center": {"lat": 13.6929, "lng": -89.2182},  # San Salvador
        "zoom": 10,
    }


@app.get("/api/shipments/{shipment_id}/route")
def get_shipment_route(
    shipment_id: str,
    workspace_id: str = Depends(get_workspace_id),
) -> dict[str, object]:
    """
    Calculate real route for a shipment using AWS Location Service.
    
    Returns:
        - distance_km: Real distance by road
        - duration_min: Estimated travel time
        - polyline: Array of [lat, lng] coordinates for the route
        - bounds: Map bounds [[min_lat, min_lng], [max_lat, max_lng]]
    """
    from app.geo_data import get_city_coords
    
    shipment = require_shipment(workspace_id, shipment_id)
    
    # Get origin and destination coordinates
    origin_coords = get_city_coords(str(shipment["origin"]))
    dest_coords = get_city_coords(str(shipment["destination"]))
    
    if not origin_coords or not dest_coords:
        raise HTTPException(
            status_code=400,
            detail="Unable to find coordinates for origin or destination"
        )
    
    try:
        # Calculate route using AWS Location Service
        route_data = calculate_route(
            origin_lat=origin_coords["lat"],
            origin_lng=origin_coords["lng"],
            dest_lat=dest_coords["lat"],
            dest_lng=dest_coords["lng"],
            travel_mode="Truck",  # Use Truck mode for logistics
        )
        
        return {
            "shipmentId": shipment_id,
            "status": shipment["status"],
            "origin": {
                "name": shipment["origin"],
                "lat": origin_coords["lat"],
                "lng": origin_coords["lng"],
            },
            "destination": {
                "name": shipment["destination"],
                "lat": dest_coords["lat"],
                "lng": dest_coords["lng"],
            },
            "route": {
                "distance_km": route_data["distance_km"],
                "duration_min": route_data["duration_min"],
                "polyline": route_data["polyline"],
                "bounds": route_data["bounds"],
                "geometry_points": route_data["geometry_points"],
            },
            "eta": shipment["eta"],
            "provider": "AWS Location Service (HERE)",
        }
        
    except RouteCalculationError as e:
        raise HTTPException(
            status_code=503,
            detail=f"Route calculation failed: {e!s}"
        ) from e


class PredictDelayRequest(InputModel):
    shipmentId: str = Field(min_length=3, max_length=24)
    lang: Literal["en", "es"] = "en"


class OptimizeRouteRequest(InputModel):
    origin: str = Field(min_length=2, max_length=80)
    destinations: list[str] = Field(min_length=2, max_length=10)
    lang: Literal["en", "es"] = "en"


class ConsolidationRequest(InputModel):
    lang: Literal["en", "es"] = "en"


@app.post("/api/predict/delay")
async def predict_delay(
    payload: PredictDelayRequest,
    workspace_id: str = Depends(get_workspace_id),
) -> dict[str, object]:
    """Predict potential delays for a shipment using AI."""
    from app.predictive import predict_delays
    
    try:
        return await predict_delays(workspace_id, payload.shipmentId, payload.lang)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail="Shipment not found.") from exc


@app.post("/api/predict/optimize-route")
async def optimize_route_endpoint(
    payload: OptimizeRouteRequest,
    workspace_id: str = Depends(get_workspace_id),
) -> dict[str, object]:
    """Optimize delivery route for multiple destinations."""
    from app.predictive import optimize_route
    
    return await optimize_route(workspace_id, payload.origin, payload.destinations, payload.lang)


@app.post("/api/predict/consolidate")
async def consolidate_shipments(
    payload: ConsolidationRequest,
    workspace_id: str = Depends(get_workspace_id),
) -> dict[str, object]:
    """Suggest shipment consolidation opportunities."""
    from app.predictive import suggest_consolidation
    
    return await suggest_consolidation(workspace_id, payload.lang)
