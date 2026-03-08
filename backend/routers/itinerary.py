from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from models.database import get_db, Region, Place, Hotel, Restaurant, Itinerary
from schemas.models import ItineraryRequest
from services.itinerary_engine import ItineraryEngine

router = APIRouter()


@router.post("/itinerary/generate")
def generate_itinerary(req: ItineraryRequest, db: Session = Depends(get_db)):
    region = db.query(Region).filter(Region.name.ilike(f"%{req.destination}%")).first()
    if not region:
        raise HTTPException(404, f"Region '{req.destination}' not found")

    all_places = db.query(Place).filter(Place.region_id == region.id).order_by(Place.rating.desc()).all()

    if req.selected_places:
        selected = db.query(Place).filter(Place.id.in_(req.selected_places)).all()
        hidden = [p for p in all_places if p.is_hidden_gem and p.id not in req.selected_places]
        places = selected + hidden[:3]
    else:
        places = all_places

    if not places:
        raise HTTPException(404, "No places found for this region")

    hotels = db.query(Hotel).filter(Hotel.region_id == region.id).order_by(Hotel.rating.desc()).all()
    restaurants = db.query(Restaurant).filter(Restaurant.region_id == region.id).order_by(Restaurant.rating.desc()).all()

    engine = ItineraryEngine()
    plan = engine.generate(places, hotels, restaurants, req.days, req.preferences or {})
    total_cost = engine.estimate_total_cost(plan, req.days)

    saved = Itinerary(
        destination=region.name, days=req.days,
        preferences=req.preferences or {}, plan=plan, total_cost_inr=total_cost,
    )
    db.add(saved)
    db.commit()
    db.refresh(saved)

    return {
        "id": saved.id,
        "destination": region.name,
        "region": {
            "id": region.id, "name": region.name,
            "latitude": region.latitude, "longitude": region.longitude,
            "description": region.description, "image_url": region.image_url,
        },
        "days": req.days,
        "plan": plan,
        "total_cost_inr": total_cost,
        "created_at": saved.created_at.isoformat(),
    }


@router.get("/itinerary/{itinerary_id}")
def get_itinerary(itinerary_id: str, db: Session = Depends(get_db)):
    it = db.query(Itinerary).filter(Itinerary.id == itinerary_id).first()
    if not it:
        raise HTTPException(404, "Itinerary not found")
    return {
        "id": it.id, "destination": it.destination, "days": it.days,
        "plan": it.plan, "total_cost_inr": it.total_cost_inr,
        "created_at": it.created_at.isoformat(),
    }


@router.get("/itineraries")
def list_itineraries(db: Session = Depends(get_db)):
    items = db.query(Itinerary).order_by(Itinerary.created_at.desc()).all()
    return [
        {"id": i.id, "destination": i.destination, "days": i.days,
         "total_cost_inr": i.total_cost_inr, "created_at": i.created_at.isoformat()}
        for i in items
    ]
