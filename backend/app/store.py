from __future__ import annotations

import json
import os
import re
import secrets
import sqlite3
from datetime import datetime
from pathlib import Path
from typing import Any, Literal
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parent.parent
DATABASE_PATH = Path(os.getenv("SENDAOPS_DB_PATH", ROOT / "data" / "sendaops.sqlite3"))
LOCAL_TIME = ZoneInfo("America/El_Salvador")
DEFAULT_WORKSPACE = "default-demo"

MovementType = Literal["customer_delivery", "branch_transfer"]
Status = Literal["Preparing", "In Transit", "Out for Delivery", "Incident", "Delivered", "Received"]

STATUS_LEGACY_MAP: dict[str, Status] = {
    "Preparando": "Preparing",
    "En tránsito": "In Transit",
    "En reparto": "Out for Delivery",
    "Incidencia": "Incident",
    "Entregado": "Delivered",
    "Recibido": "Received",
}

HUB_ROUTES: dict[tuple[str, str], dict[str, Any]] = {
    ("Santa Tecla", "San Salvador"): {"distance_km": 14, "typical_eta": "Today · 2:30–4:00 PM", "hub_note": "Metro West corridor"},
    ("San Salvador", "Antiguo Cuscatlán"): {"distance_km": 9, "typical_eta": "Today · 3:00–4:30 PM", "hub_note": "Urban express loop"},
    ("Soyapango", "San Salvador"): {"distance_km": 12, "typical_eta": "Today · 3:30–5:00 PM", "hub_note": "East industrial corridor"},
    ("Santa Tecla", "San Miguel"): {"distance_km": 148, "typical_eta": "Today · 4:30–6:30 PM", "hub_note": "Pan-American trunk route"},
    ("Santa Tecla", "Santa Ana"): {"distance_km": 58, "typical_eta": "Today · 3:00–5:00 PM", "hub_note": "Western highway corridor"},
    ("San Salvador", "Soyapango"): {"distance_km": 12, "typical_eta": "Today · 2:45–4:15 PM", "hub_note": "East industrial corridor"},
}


def normalize_workspace_id(raw: str | None) -> str:
    if not raw:
        return DEFAULT_WORKSPACE
    cleaned = re.sub(r"[^A-Za-z0-9_-]", "", raw.strip())[:64]
    return cleaned if len(cleaned) >= 4 else DEFAULT_WORKSPACE


def normalize_status(raw: str) -> str:
    return STATUS_LEGACY_MAP.get(raw, raw)


def now_label() -> str:
    return datetime.now(LOCAL_TIME).strftime("%I:%M %p")


def make_event(title: str, detail: str, time: str, done: bool = True) -> dict[str, Any]:
    return {"title": title, "detail": detail, "time": time, "done": done}


def demo_shipments() -> list[dict[str, Any]]:
    return [
        {
            "id": "CC-1048",
            "movementType": "customer_delivery",
            "recipient": "Green Market",
            "reference": "Order MV-208",
            "receiptCode": "4821",
            "origin": "Santa Tecla",
            "destination": "San Salvador",
            "status": "Out for Delivery",
            "eta": "Today · 2:30–4:00 PM",
            "updated": "8m ago",
            "events": [
                make_event("Order prepared", "Dispatch hub · Santa Tecla", "8:10 AM"),
                make_event("In transit", "Departure confirmed by driver", "9:02 AM"),
                make_event("Out for delivery", "Next stop in San Salvador", "11:42 AM"),
                make_event("Delivery completed", "Receipt confirmation", "Pending", False),
            ],
        },
        {
            "id": "CC-1042",
            "movementType": "customer_delivery",
            "recipient": "Monte Alto Coffee",
            "reference": "Order CMA-517",
            "receiptCode": "5170",
            "origin": "San Salvador",
            "destination": "Antiguo Cuscatlán",
            "status": "In Transit",
            "eta": "Today · 3:00–5:00 PM",
            "updated": "22m ago",
            "events": [
                make_event("Order prepared", "Dispatch hub · San Salvador", "9:05 AM"),
                make_event("In transit", "Departure confirmed by driver", "10:16 AM"),
                make_event("Out for delivery", "Next stop: Antiguo Cuscatlán", "Pending", False),
                make_event("Delivery completed", "Receipt confirmation", "Pending", False),
            ],
        },
        {
            "id": "CC-1036",
            "movementType": "customer_delivery",
            "recipient": "Vida Pharmacy",
            "reference": "Order FV-092",
            "receiptCode": "4092",
            "origin": "Soyapango",
            "destination": "San Salvador",
            "status": "Incident",
            "eta": "Update pending",
            "updated": "36m ago",
            "events": [
                make_event("Order prepared", "Dispatch hub · Soyapango", "8:30 AM"),
                make_event("In transit", "Departure confirmed by driver", "9:12 AM"),
                make_event("Incident reported", "Route congestion delay · new ETA pending", "10:54 AM"),
                make_event("Delivery completed", "Receipt confirmation", "Pending", False),
            ],
        },
        {
            "id": "CC-1029",
            "movementType": "customer_delivery",
            "recipient": "Hardware 25",
            "reference": "Order FL-341",
            "receiptCode": "0341",
            "origin": "Santa Tecla",
            "destination": "Antiguo Cuscatlán",
            "status": "Delivered",
            "eta": "Delivered today · 10:18 AM",
            "updated": "1h ago",
            "events": [
                make_event("Order prepared", "Dispatch hub · Santa Tecla", "7:40 AM"),
                make_event("In transit", "Departure confirmed by driver", "8:20 AM"),
                make_event("Out for delivery", "Approaching Antiguo Cuscatlán", "9:46 AM"),
                make_event("Delivery completed", "Receipt confirmed", "10:18 AM"),
            ],
        },
        {
            "id": "TR-2071",
            "movementType": "branch_transfer",
            "recipient": "San Miguel Branch",
            "reference": "Transfer TR-2071",
            "receiptCode": "2071",
            "origin": "Santa Tecla",
            "destination": "San Miguel",
            "status": "In Transit",
            "eta": "Today · 3:30–5:00 PM",
            "updated": "12m ago",
            "events": [
                make_event("Transfer prepared", "Cargo staged at Santa Tecla branch", "9:15 AM"),
                make_event("En route to branch", "Dispatch departure logged", "10:05 AM"),
                make_event("Branch receipt", "Receiving branch will confirm arrival", "Pending", False),
            ],
        },
    ]


def connect() -> sqlite3.Connection:
    DATABASE_PATH.parent.mkdir(parents=True, exist_ok=True)
    connection = sqlite3.connect(DATABASE_PATH, timeout=10)
    connection.execute("PRAGMA journal_mode=WAL;")
    connection.execute("PRAGMA busy_timeout=10000;")
    connection.row_factory = sqlite3.Row
    return connection


def initialize_database() -> None:
    with connect() as connection:
        cols = [row["name"] for row in connection.execute("PRAGMA table_info(shipments)").fetchall()]
        if cols and "workspace_id" not in cols:
            connection.execute("ALTER TABLE shipments RENAME TO shipments_legacy")
            cols = []

        if not cols:
            connection.execute(
                """
                CREATE TABLE IF NOT EXISTS shipments (
                    seq INTEGER PRIMARY KEY AUTOINCREMENT,
                    workspace_id TEXT NOT NULL,
                    id TEXT NOT NULL,
                    payload TEXT NOT NULL,
                    UNIQUE(workspace_id, id)
                )
                """
            )
            legacy_exists = connection.execute(
                "SELECT 1 FROM sqlite_master WHERE type='table' AND name='shipments_legacy'"
            ).fetchone()
            if legacy_exists:
                connection.execute("DROP TABLE shipments_legacy")

        ensure_workspace_seeded_conn(connection, DEFAULT_WORKSPACE)


def ensure_workspace_seeded_conn(connection: sqlite3.Connection, workspace_id: str) -> None:
    count = connection.execute(
        "SELECT COUNT(*) FROM shipments WHERE workspace_id = ?",
        (workspace_id,),
    ).fetchone()[0]
    if count == 0:
        connection.executemany(
            "INSERT OR IGNORE INTO shipments (workspace_id, id, payload) VALUES (?, ?, ?)",
            [(workspace_id, item["id"], json.dumps(item, ensure_ascii=False)) for item in demo_shipments()],
        )


def reset_workspace(workspace_id: str) -> list[dict[str, Any]]:
    with connect() as connection:
        connection.execute("DELETE FROM shipments WHERE workspace_id = ?", (workspace_id,))
        ensure_workspace_seeded_conn(connection, workspace_id)
    return list_shipments(workspace_id)


def _deserialize(row: sqlite3.Row) -> dict[str, Any]:
    item = json.loads(row["payload"])
    item["status"] = normalize_status(str(item.get("status", "Preparing")))
    return item


def list_shipments(workspace_id: str) -> list[dict[str, Any]]:
    with connect() as connection:
        ensure_workspace_seeded_conn(connection, workspace_id)
        rows = connection.execute(
            "SELECT payload FROM shipments WHERE workspace_id = ? ORDER BY seq DESC",
            (workspace_id,),
        ).fetchall()
    return [_deserialize(row) for row in rows]


def get_shipment(workspace_id: str, shipment_id: str) -> dict[str, Any] | None:
    with connect() as connection:
        ensure_workspace_seeded_conn(connection, workspace_id)
        row = connection.execute(
            "SELECT payload FROM shipments WHERE workspace_id = ? AND id = ?",
            (workspace_id, shipment_id),
        ).fetchone()
    return _deserialize(row) if row else None


def save_shipment(workspace_id: str, shipment: dict[str, Any]) -> None:
    with connect() as connection:
        connection.execute(
            """
            INSERT INTO shipments (workspace_id, id, payload) VALUES (?, ?, ?)
            ON CONFLICT(workspace_id, id) DO UPDATE SET payload = excluded.payload
            """,
            (workspace_id, shipment["id"], json.dumps(shipment, ensure_ascii=False)),
        )


def create_shipment_record(
    workspace_id: str,
    movement_type: MovementType,
    recipient: str,
    reference: str,
    origin: str,
    destination: str,
    eta_override: str | None = None,
) -> dict[str, Any] | None:
    prefix = "TR" if movement_type == "branch_transfer" else "SD"
    existing_ids = {item["id"] for item in list_shipments(workspace_id)}
    shipment_id = ""
    for _ in range(25):
        candidate = f"{prefix}-{secrets.randbelow(9000) + 1000}"
        if candidate not in existing_ids:
            shipment_id = candidate
            break
    if not shipment_id:
        return None

    is_transfer = movement_type == "branch_transfer"
    time = now_label()
    route_meta = HUB_ROUTES.get((origin, destination))
    eta = eta_override or (route_meta["typical_eta"] if route_meta else "ETA pending confirmation")
    shipment: dict[str, Any] = {
        "id": shipment_id,
        "movementType": movement_type,
        "recipient": recipient,
        "reference": reference,
        "receiptCode": f"{secrets.randbelow(10000):04d}",
        "origin": origin,
        "destination": destination,
        "status": "Preparing",
        "eta": eta,
        "updated": "just now",
        "events": [
            make_event(
                "Transfer prepared" if is_transfer else "Order prepared",
                "Awaiting branch departure" if is_transfer else "Awaiting dispatch hub departure",
                time,
            ),
            make_event(
                "En route to branch" if is_transfer else "In transit",
                "Departure logged by operations" if is_transfer else "Departure confirmed by driver",
                "Pending",
                False,
            ),
            *([] if is_transfer else [make_event("Out for delivery", f"Approaching {destination}", "Pending", False)]),
            make_event(
                "Branch receipt" if is_transfer else "Delivery completed",
                "Receiving branch will confirm arrival" if is_transfer else "Receipt confirmation",
                "Pending",
                False,
            ),
        ],
    }
    save_shipment(workspace_id, shipment)
    return shipment


def public_shipment(shipment: dict[str, Any]) -> dict[str, Any]:
    allowed_fields = (
        "id",
        "movementType",
        "recipient",
        "reference",
        "origin",
        "destination",
        "status",
        "eta",
        "updated",
        "events",
    )
    return {key: shipment[key] for key in allowed_fields}


def is_terminal(shipment: dict[str, Any]) -> bool:
    return (shipment["movementType"] == "branch_transfer" and shipment["status"] == "Received") or (
        shipment["movementType"] == "customer_delivery" and shipment["status"] == "Delivered"
    )


def add_done_event(shipment: dict[str, Any], new_event: dict[str, Any]) -> None:
    events = shipment["events"]
    shipment["events"] = [item for item in events if item.get("done")] + [new_event]


def get_corridor_load(workspace_id: str, origin: str, destination: str) -> dict[str, Any]:
    shipments = list_shipments(workspace_id)
    same_corridor = [
        item for item in shipments if item["origin"] == origin and item["destination"] == destination
    ]
    incidents = [item["id"] for item in shipments if item["status"] == "Incident"]
    active = [item["id"] for item in shipments if item["status"] in ("Preparing", "In Transit", "Out for Delivery")]
    route_info = HUB_ROUTES.get(
        (origin, destination),
        {"distance_km": 35, "typical_eta": "Today · 3:00–5:30 PM", "hub_note": "Regional distribution route"},
    )
    return {
        "origin": origin,
        "destination": destination,
        "distance_km": route_info["distance_km"],
        "typical_eta": route_info["typical_eta"],
        "corridor_note": route_info["hub_note"],
        "same_corridor_shipments": len(same_corridor),
        "workspace_active_count": len(active),
        "workspace_incidents": incidents,
    }


def list_corridors(workspace_id: str) -> list[dict[str, Any]]:
    shipments = list_shipments(workspace_id)
    corridors: list[dict[str, Any]] = []
    seen_pairs: set[tuple[str, str]] = set()

    for (origin, destination), meta in HUB_ROUTES.items():
        seen_pairs.add((origin, destination))
        matching = [item for item in shipments if item["origin"] == origin and item["destination"] == destination]
        corridors.append(
            {
                "origin": origin,
                "destination": destination,
                "distance_km": meta["distance_km"],
                "typical_eta": meta["typical_eta"],
                "hub_note": meta["hub_note"],
                "total_count": len(matching),
                "active_count": sum(
                    1 for item in matching if item["status"] in ("Preparing", "In Transit", "Out for Delivery")
                ),
                "incident_count": sum(1 for item in matching if item["status"] == "Incident"),
            }
        )

    for item in shipments:
        pair = (str(item["origin"]), str(item["destination"]))
        if pair in seen_pairs:
            continue
        seen_pairs.add(pair)
        matching = [s for s in shipments if s["origin"] == pair[0] and s["destination"] == pair[1]]
        corridors.append(
            {
                "origin": pair[0],
                "destination": pair[1],
                "distance_km": 35,
                "typical_eta": "Today · 3:00–5:30 PM",
                "hub_note": "Custom dispatch corridor",
                "total_count": len(matching),
                "active_count": sum(
                    1 for s in matching if s["status"] in ("Preparing", "In Transit", "Out for Delivery")
                ),
                "incident_count": sum(1 for s in matching if s["status"] == "Incident"),
            }
        )

    return corridors
