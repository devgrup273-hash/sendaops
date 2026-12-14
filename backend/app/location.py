"""AWS Location Service integration for route calculation."""
from __future__ import annotations
import logging
from functools import lru_cache
from typing import Any
import boto3
from botocore.exceptions import BotoCoreError, ClientError

logger = logging.getLogger(__name__)

ROUTE_CALCULATOR_NAME = "sendaops-routes"
PLACE_INDEX_NAME = "sendaops-places"


@lru_cache(maxsize=1)
def get_location_client() -> Any:
    """Get cached AWS Location Service client."""
    return boto3.client("location", region_name="us-east-1")


class RouteCalculationError(Exception):
    """Raised when route calculation fails."""
    pass


def calculate_route(
    origin_lat: float,
    origin_lng: float,
    dest_lat: float,
    dest_lng: float,
    travel_mode: str = "Car",
) -> dict[str, Any]:
    """
    Calculate route between two points using AWS Location Service.
    
    Args:
        origin_lat: Origin latitude
        origin_lng: Origin longitude
        dest_lat: Destination latitude
        dest_lng: Destination longitude
        travel_mode: Travel mode (Car, Truck, Walking)
    
    Returns:
        dict with:
            - distance_km: Distance in kilometers
            - duration_min: Duration in minutes
            - polyline: List of [lat, lng] coordinates
            - bounds: [[min_lat, min_lng], [max_lat, max_lng]]
    
    Raises:
        RouteCalculationError: If route calculation fails
    """
    client = get_location_client()
    
    logger.info(
        f"Calculating route: ({origin_lat}, {origin_lng}) -> ({dest_lat}, {dest_lng})"
    )
    
    try:
        # AWS Location Service uses [lng, lat] format (GeoJSON standard)
        response = client.calculate_route(
            CalculatorName=ROUTE_CALCULATOR_NAME,
            DeparturePosition=[origin_lng, origin_lat],
            DestinationPosition=[dest_lng, dest_lat],
            TravelMode=travel_mode,
            IncludeLegGeometry=True,
            DistanceUnit="Kilometers",
            DepartNow=True,
        )
        
        # Extract route leg (first segment)
        leg = response["Legs"][0]
        
        # Convert LineString from [lng, lat] to [lat, lng] for Leaflet
        geometry = leg.get("Geometry", {})
        line_string = geometry.get("LineString", [])
        polyline = [[coord[1], coord[0]] for coord in line_string]  # swap lng,lat -> lat,lng
        
        # Calculate bounding box
        if polyline:
            lats = [coord[0] for coord in polyline]
            lngs = [coord[1] for coord in polyline]
            bounds = [
                [min(lats), min(lngs)],  # southwest
                [max(lats), max(lngs)],  # northeast
            ]
        else:
            bounds = [[origin_lat, origin_lng], [dest_lat, dest_lng]]
        
        result = {
            "distance_km": round(leg["Distance"], 2),
            "duration_min": round(leg["DurationSeconds"] / 60, 1),
            "polyline": polyline,
            "bounds": bounds,
            "geometry_points": len(polyline),
        }
        
        logger.info(
            f"Route calculated: {result['distance_km']} km, "
            f"{result['duration_min']} min, "
            f"{result['geometry_points']} points"
        )
        
        return result
        
    except ClientError as e:
        error_code = e.response.get("Error", {}).get("Code", "Unknown")
        error_msg = e.response.get("Error", {}).get("Message", str(e))
        logger.error(f"AWS Location Service error ({error_code}): {error_msg}")
        raise RouteCalculationError(
            f"Failed to calculate route: {error_msg}"
        ) from e
        
    except BotoCoreError as e:
        logger.error(f"AWS SDK error: {e}")
        raise RouteCalculationError(
            "AWS service temporarily unavailable"
        ) from e
        
    except Exception as e:
        logger.error(f"Unexpected error calculating route: {e}")
        raise RouteCalculationError(
            f"Route calculation failed: {str(e)}"
        ) from e


def parse_coordinates(location_str: str) -> tuple[float, float] | None:
    """
    Parse coordinates from string format.
    
    Supports formats:
        - "lat,lng" -> (19.4326, -99.1332)
        - "lat, lng" -> (19.4326, -99.1332)
    
    Returns:
        (lat, lng) tuple or None if invalid
    """
    if not location_str:
        return None
    
    try:
        parts = location_str.strip().split(",")
        if len(parts) != 2:
            return None
        
        lat = float(parts[0].strip())
        lng = float(parts[1].strip())
        
        # Validate ranges
        if not (-90 <= lat <= 90):
            logger.warning(f"Invalid latitude: {lat}")
            return None
        if not (-180 <= lng <= 180):
            logger.warning(f"Invalid longitude: {lng}")
            return None
        
        return (lat, lng)
        
    except (ValueError, AttributeError) as e:
        logger.warning(f"Failed to parse coordinates from '{location_str}': {e}")
        return None


def calculate_straight_line_distance(
    lat1: float, lng1: float, lat2: float, lng2: float
) -> float:
    """
    Calculate straight-line distance using Haversine formula.
    
    Returns:
        Distance in kilometers
    """
    from math import radians, sin, cos, sqrt, atan2
    
    R = 6371  # Earth radius in km
    
    lat1_rad = radians(lat1)
    lat2_rad = radians(lat2)
    delta_lat = radians(lat2 - lat1)
    delta_lng = radians(lng2 - lng1)
    
    a = sin(delta_lat / 2) ** 2 + cos(lat1_rad) * cos(lat2_rad) * sin(delta_lng / 2) ** 2
    c = 2 * atan2(sqrt(a), sqrt(1 - a))
    
    return R * c
