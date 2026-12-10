from __future__ import annotations

import hmac
import json
import os
import secrets
import sqlite3
from datetime import datetime
from pathlib import Path
from typing import Literal
from zoneinfo import ZoneInfo

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict, Field


ROOT = Path(__file__).resolve().parent.parent
DATABASE_PATH = Path(os.getenv("SENDAOPS_DB_PATH", ROOT / "data" / "sendaops.sqlite3"))
LOCAL_TIME = ZoneInfo("America/El_Salvador")

MovementType = Literal["customer_delivery", "branch_transfer"]
Status = Literal["Preparando", "En tránsito", "En reparto", "Entregado", "Recibido", "Incidencia"]

app = FastAPI(
    title="SendaOps API",
    version="0.2.0",
    description="API local de demostración para entregas y traslados independientes.",
)

allowed_origins = [
    origin.strip()
    for origin in os.getenv("SENDAOPS_ALLOWED_ORIGINS", "http://localhost:4200,http://127.0.0.1:4200").split(",")
    if origin.strip()
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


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


def now_label() -> str:
    return datetime.now(LOCAL_TIME).strftime("%I:%M %p").lower()


def event(title: str, detail: str, time: str, done: bool = True) -> dict[str, object]:
    return {"title": title, "detail": detail, "time": time, "done": done}


def demo_shipments() -> list[dict[str, object]]:
    return [
        {
            "id": "CC-1048", "movementType": "customer_delivery", "recipient": "Mercado Verde",
            "reference": "Pedido MV-208", "receiptCode": "4821", "origin": "Santa Tecla",
            "destination": "San Salvador", "status": "En reparto", "eta": "Hoy · 2:30–4:00 p. m.",
            "updated": "hace 8 min", "events": [
                event("Pedido preparado", "Centro de despacho · Santa Tecla", "8:10 a. m."),
                event("En camino", "Salida confirmada por el conductor", "9:02 a. m."),
                event("En reparto", "Entrega próxima en San Salvador", "11:42 a. m."),
                event("Entrega completada", "Confirmación de recepción", "Pendiente", False),
            ],
        },
        {
            "id": "CC-1042", "movementType": "customer_delivery", "recipient": "Café Monte Alto",
            "reference": "Pedido CMA-517", "receiptCode": "5170", "origin": "San Salvador",
            "destination": "Antiguo Cuscatlán", "status": "En tránsito", "eta": "Hoy · 3:00–5:00 p. m.",
            "updated": "hace 22 min", "events": [
                event("Pedido preparado", "Centro de despacho · San Salvador", "9:05 a. m."),
                event("En camino", "Salida confirmada por el conductor", "10:16 a. m."),
                event("En reparto", "Próxima parada: Antiguo Cuscatlán", "Pendiente", False),
                event("Entrega completada", "Confirmación de recepción", "Pendiente", False),
            ],
        },
        {
            "id": "CC-1036", "movementType": "customer_delivery", "recipient": "Farmacias Vida",
            "reference": "Pedido FV-092", "receiptCode": "4092", "origin": "Soyapango",
            "destination": "San Salvador", "status": "Incidencia", "eta": "Actualización pendiente",
            "updated": "hace 36 min", "events": [
                event("Pedido preparado", "Centro de despacho · Soyapango", "8:30 a. m."),
                event("En camino", "Salida confirmada por el conductor", "9:12 a. m."),
                event("Incidencia reportada", "Retraso en ruta · nueva hora por confirmar", "10:54 a. m."),
                event("Entrega completada", "Confirmación de recepción", "Pendiente", False),
            ],
        },
        {
            "id": "CC-1029", "movementType": "customer_delivery", "recipient": "Ferretería La 25",
            "reference": "Pedido FL-341", "receiptCode": "0341", "origin": "Santa Tecla",
            "destination": "Antiguo Cuscatlán", "status": "Entregado", "eta": "Entregado hoy · 10:18 a. m.",
            "updated": "hace 1 h", "events": [
                event("Pedido preparado", "Centro de despacho · Santa Tecla", "7:40 a. m."),
                event("En camino", "Salida confirmada por el conductor", "8:20 a. m."),
                event("En reparto", "Entrega próxima en Antiguo Cuscatlán", "9:46 a. m."),
                event("Entrega completada", "Recepción confirmada", "10:18 a. m."),
            ],
        },
        {
            "id": "TR-2071", "movementType": "branch_transfer", "recipient": "Sucursal San Miguel",
            "reference": "Traslado TR-2071", "receiptCode": "2071", "origin": "Santa Tecla",
            "destination": "San Miguel", "status": "En tránsito", "eta": "Hoy · 3:30–5:00 p. m.",
            "updated": "hace 12 min", "events": [
                event("Traslado preparado", "Mercancía lista en sucursal Santa Tecla", "9:15 a. m."),
                event("En camino a la sucursal", "Salida registrada en la demostración", "10:05 a. m."),
                event("Recepción en sucursal", "La sucursal receptora confirmará la llegada", "Pendiente", False),
            ],
        },
    ]


def connect() -> sqlite3.Connection:
    DATABASE_PATH.parent.mkdir(parents=True, exist_ok=True)
    connection = sqlite3.connect(DATABASE_PATH, timeout=10)
    connection.row_factory = sqlite3.Row
    return connection


def initialize_database() -> None:
    with connect() as connection:
        connection.execute(
            "CREATE TABLE IF NOT EXISTS shipments (id TEXT PRIMARY KEY, payload TEXT NOT NULL)"
        )
        count = connection.execute("SELECT COUNT(*) FROM shipments").fetchone()[0]
        if count == 0:
            connection.executemany(
                "INSERT INTO shipments (id, payload) VALUES (?, ?)",
                [(item["id"], json.dumps(item, ensure_ascii=False)) for item in demo_shipments()],
            )


def save_shipment(shipment: dict[str, object]) -> None:
    with connect() as connection:
        connection.execute(
            "INSERT INTO shipments (id, payload) VALUES (?, ?) "
            "ON CONFLICT(id) DO UPDATE SET payload = excluded.payload",
            (shipment["id"], json.dumps(shipment, ensure_ascii=False)),
        )


def get_shipment(shipment_id: str) -> dict[str, object] | None:
    with connect() as connection:
        row = connection.execute("SELECT payload FROM shipments WHERE id = ?", (shipment_id,)).fetchone()
    return json.loads(row["payload"]) if row else None


def all_shipments() -> list[dict[str, object]]:
    with connect() as connection:
        rows = connection.execute("SELECT payload FROM shipments ORDER BY rowid DESC").fetchall()
    return [json.loads(row["payload"]) for row in rows]


def require_shipment(shipment_id: str) -> dict[str, object]:
    shipment = get_shipment(shipment_id)
    if shipment is None:
        raise HTTPException(status_code=404, detail="No se encontró el despacho.")
    return shipment


def public_shipment(shipment: dict[str, object]) -> dict[str, object]:
    allowed_fields = ("id", "movementType", "recipient", "reference", "origin", "destination", "status", "eta", "updated", "events")
    return {key: shipment[key] for key in allowed_fields}


def is_terminal(shipment: dict[str, object]) -> bool:
    return (shipment["movementType"] == "branch_transfer" and shipment["status"] == "Recibido") or (
        shipment["movementType"] == "customer_delivery" and shipment["status"] == "Entregado"
    )


def add_done_event(shipment: dict[str, object], new_event: dict[str, object]) -> None:
    events = shipment["events"]
    shipment["events"] = [item for item in events if item.get("done")] + [new_event]


@app.on_event("startup")
def startup() -> None:
    initialize_database()


@app.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok", "service": "sendaops-api"}


@app.get("/api/shipments")
def list_shipments() -> list[dict[str, object]]:
    return all_shipments()


@app.post("/api/shipments", status_code=201)
def create_shipment(payload: CreateShipment) -> dict[str, object]:
    movement_prefix = "TR" if payload.movementType == "branch_transfer" else "SD"
    existing_ids = {item["id"] for item in all_shipments()}
    shipment_id = ""
    for _ in range(20):
        candidate = f"{movement_prefix}-{secrets.randbelow(9000) + 1000}"
        if candidate not in existing_ids:
            shipment_id = candidate
            break
    if not shipment_id:
        raise HTTPException(status_code=503, detail="No se pudo generar la referencia del despacho.")

    is_transfer = payload.movementType == "branch_transfer"
    time = now_label()
    shipment: dict[str, object] = {
        "id": shipment_id,
        "movementType": payload.movementType,
        "recipient": payload.recipient,
        "reference": payload.reference,
        "receiptCode": f"{secrets.randbelow(10000):04d}",
        "origin": payload.origin,
        "destination": payload.destination,
        "status": "Preparando",
        "eta": "Hora por confirmar",
        "updated": "ahora",
        "events": [
            event(
                "Traslado preparado" if is_transfer else "Pedido preparado",
                "Pendiente de salida de la sucursal" if is_transfer else "Pendiente de salida del centro de despacho",
                time,
            ),
            event(
                "En camino a la sucursal" if is_transfer else "En camino",
                "Salida registrada por el equipo" if is_transfer else "Salida confirmada por el conductor",
                "Pendiente",
                False,
            ),
            *([] if is_transfer else [event("En reparto", f"Entrega próxima en {payload.destination}", "Pendiente", False)]),
            event(
                "Recepción en sucursal" if is_transfer else "Entrega completada",
                "La sucursal receptora confirmará la llegada" if is_transfer else "Confirmación de recepción",
                "Pendiente",
                False,
            ),
        ],
    }
    save_shipment(shipment)
    return shipment


@app.post("/api/shipments/{shipment_id}/advance")
def advance_shipment(shipment_id: str) -> dict[str, object]:
    shipment = require_shipment(shipment_id)
    if is_terminal(shipment):
        raise HTTPException(status_code=409, detail="El despacho ya está completo.")

    previous_status = shipment["status"]
    if shipment["movementType"] == "branch_transfer":
        next_status = "En tránsito" if previous_status in ("Preparando", "Incidencia") else "Recibido"
        title = "Recepción en sucursal" if next_status == "Recibido" else (
            "Traslado reanudado" if previous_status == "Incidencia" else "En camino a la sucursal"
        )
        detail = "Llegada confirmada en la demostración" if next_status == "Recibido" else "Actualización registrada en la demostración"
        terminal_label = "Recibido"
    else:
        next_status = {
            "Preparando": "En tránsito",
            "En tránsito": "En reparto",
            "En reparto": "Entregado",
            "Incidencia": "En tránsito",
        }.get(str(previous_status), "En tránsito")
        title = "Entrega completada" if next_status == "Entregado" else (
            "Entrega reanudada" if previous_status == "Incidencia" else next_status
        )
        detail = "Recepción confirmada en la demostración" if next_status == "Entregado" else "Actualización registrada en la demostración"
        terminal_label = "Entregado"

    time = now_label()
    shipment["status"] = next_status
    shipment["updated"] = "ahora"
    if next_status == terminal_label:
        shipment["eta"] = f"{terminal_label} hoy · {time}"
    add_done_event(shipment, event(title, detail, time))
    save_shipment(shipment)
    return shipment


@app.post("/api/shipments/{shipment_id}/incident")
def report_incident(shipment_id: str) -> dict[str, object]:
    shipment = require_shipment(shipment_id)
    if is_terminal(shipment):
        raise HTTPException(status_code=409, detail="El despacho ya está completo.")
    time = now_label()
    shipment["status"] = "Incidencia"
    shipment["eta"] = "Actualización pendiente"
    shipment["updated"] = "ahora"
    add_done_event(
        shipment,
        event(
            "Incidencia en traslado" if shipment["movementType"] == "branch_transfer" else "Incidencia reportada",
            "Novedad en ruta · actualización pendiente",
            time,
        ),
    )
    save_shipment(shipment)
    return shipment


@app.get("/api/tracking/{shipment_id}")
def get_public_tracking(shipment_id: str) -> dict[str, object]:
    shipment = require_shipment(shipment_id)
    return public_shipment(shipment)


@app.post("/api/tracking/{shipment_id}/confirm")
def confirm_receipt(shipment_id: str, payload: ConfirmReceipt) -> dict[str, object]:
    shipment = require_shipment(shipment_id)
    can_confirm = (shipment["movementType"] == "customer_delivery" and shipment["status"] == "En reparto") or (
        shipment["movementType"] == "branch_transfer" and shipment["status"] == "En tránsito"
    )
    if not can_confirm:
        raise HTTPException(status_code=409, detail="La recepción aún no puede confirmarse para este estado.")
    if not hmac.compare_digest(str(shipment["receiptCode"]), payload.receiptCode):
        raise HTTPException(status_code=400, detail="El código de recepción no coincide.")

    time = now_label()
    is_transfer = shipment["movementType"] == "branch_transfer"
    completed_status = "Recibido" if is_transfer else "Entregado"
    shipment["status"] = completed_status
    shipment["updated"] = "ahora"
    shipment["eta"] = f"{completed_status} hoy · {time}"
    add_done_event(
        shipment,
        event(
            "Recepción confirmada en sucursal" if is_transfer else "Entrega confirmada por quien recibe",
            "Código de recepción aceptado en la demostración",
            time,
        ),
    )
    save_shipment(shipment)
    return public_shipment(shipment)
