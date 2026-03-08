"""
Yatra — Pydantic Schemas for request/response validation
"""

from pydantic import BaseModel
from typing import Optional, List, Any
from datetime import datetime


# ── Region ───────────────────────────────────

class RegionOut(BaseModel):
    id: str
    name: str
    description: Optional[str] = None
    image_url: Optional[str] = None
    latitude: float
    longitude: float
    class Config:
        from_attributes = True


# ── Place ────────────────────────────────────

class PlaceOut(BaseModel):
    id: str
    region_id: str
    name: str
    category: str
    description: Optional[str] = None
    image_url: Optional[str] = None
    latitude: float
    longitude: float
    rating: float
    avg_visit_minutes: int
    recommended_day_part: str
    altitude_meters: int
    entry_fee_inr: int
    is_hidden_gem: bool
    class Config:
        from_attributes = True


# ── Hotel ────────────────────────────────────

class HotelOut(BaseModel):
    id: str
    region_id: str
    name: str
    category: str
    price_per_night_inr: int
    rating: float
    latitude: float
    longitude: float
    amenities: list
    image_url: Optional[str] = None
    class Config:
        from_attributes = True


# ── Restaurant ───────────────────────────────

class RestaurantOut(BaseModel):
    id: str
    region_id: str
    name: str
    cuisine: Optional[str] = None
    avg_cost_inr: int
    rating: float
    latitude: float
    longitude: float
    image_url: Optional[str] = None
    class Config:
        from_attributes = True


# ── Travel Cost ──────────────────────────────

class TravelCostOut(BaseModel):
    id: str
    from_region: str
    to_region: str
    mode: str
    cost_inr: int
    duration_hours: float
    frequency: Optional[str] = None
    class Config:
        from_attributes = True


# ── Itinerary ────────────────────────────────

class ItineraryRequest(BaseModel):
    destination: str
    days: int = 3
    selected_places: Optional[List[str]] = None
    preferences: Optional[dict] = None


class ItineraryOut(BaseModel):
    id: str
    destination: str
    region: dict
    days: int
    plan: list
    total_cost_inr: int
    created_at: Optional[str] = None
    class Config:
        from_attributes = True
