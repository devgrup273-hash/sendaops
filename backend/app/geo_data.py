"""
Geographic data for SendaOps locations.
Coordinates are approximate center points for each city in El Salvador.
"""

from typing import TypedDict


class CityCoordinates(TypedDict):
    lat: float
    lng: float
    name: str


# Real approximate coordinates for El Salvador cities
CITY_COORDINATES: dict[str, CityCoordinates] = {
    "Santa Tecla": {"lat": 13.6769, "lng": -89.2797, "name": "Santa Tecla"},
    "San Salvador": {"lat": 13.6929, "lng": -89.2182, "name": "San Salvador"},
    "Antiguo Cuscatlán": {"lat": 13.6648, "lng": -89.2502, "name": "Antiguo Cuscatlán"},
    "Soyapango": {"lat": 13.7010, "lng": -89.1398, "name": "Soyapango"},
    "Santa Ana": {"lat": 13.9942, "lng": -89.5597, "name": "Santa Ana"},
    "San Miguel": {"lat": 13.4833, "lng": -88.1833, "name": "San Miguel"},
}


def get_city_coords(city_name: str) -> CityCoordinates | None:
    """Get coordinates for a city, or None if not found."""
    return CITY_COORDINATES.get(city_name)


def get_all_cities() -> list[CityCoordinates]:
    """Get all city coordinates."""
    return list(CITY_COORDINATES.values())
