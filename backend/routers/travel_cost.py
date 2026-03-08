from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import List, Optional

from models.database import get_db, TravelCost
from schemas.models import TravelCostOut

router = APIRouter()


@router.get("/travel-cost", response_model=List[TravelCostOut])
def get_travel_costs(
    from_region: str = Query("Kolkata"),
    to_region: Optional[str] = Query(None),
    mode: Optional[str] = Query(None),
    db: Session = Depends(get_db),
):
    q = db.query(TravelCost)
    if from_region:
        q = q.filter(TravelCost.from_region.ilike(f"%{from_region}%"))
    if to_region:
        q = q.filter(TravelCost.to_region.ilike(f"%{to_region}%"))
    if mode:
        q = q.filter(TravelCost.mode == mode)
    return q.order_by(TravelCost.cost_inr.asc()).all()


@router.get("/travel-cost/summary")
def get_cost_summary(
    to_region: str = Query(...),
    days: int = Query(3),
    hotel_category: str = Query("mid_range"),
    db: Session = Depends(get_db),
):
    transport_opts = (
        db.query(TravelCost)
        .filter(TravelCost.from_region == "Kolkata", TravelCost.to_region.ilike(f"%{to_region}%"))
        .order_by(TravelCost.cost_inr)
        .all()
    )

    transport_list = [
        {"mode": t.mode, "cost_inr": t.cost_inr, "duration_hours": t.duration_hours,
         "frequency": t.frequency, "round_trip_cost": t.cost_inr * 2}
        for t in transport_opts
    ]

    cheapest = transport_list[0] if transport_list else {"round_trip_cost": 2000, "mode": "train"}
    transport_cost = cheapest["round_trip_cost"]

    hotel_prices = {"budget": 1000, "mid_range": 3500, "luxury": 8500}
    hotel_pn = hotel_prices.get(hotel_category, 3500)
    nights = max(1, days - 1)
    hotel_total = hotel_pn * nights

    food_pd = 800
    local_pd = 500
    sight_pd = 300
    total = transport_cost + hotel_total + food_pd * days + local_pd * days + sight_pd * days

    return {
        "destination": to_region,
        "days": days,
        "breakdown": {
            "transport": {"options": transport_list, "round_trip_cost": transport_cost},
            "accommodation": {"category": hotel_category, "per_night": hotel_pn, "nights": nights, "total": hotel_total},
            "food": {"per_day": food_pd, "total": food_pd * days},
            "local_transport": {"per_day": local_pd, "total": local_pd * days},
            "sightseeing": {"per_day": sight_pd, "total": sight_pd * days},
        },
        "total_estimated_cost_inr": total,
        "per_day_cost_inr": round(total / days),
    }
