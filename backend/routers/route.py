from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from models.database import get_db, Place
from algorithms.exploration_path import generate_exploration_route

router = APIRouter()


@router.get("/route")
def get_route(
    place_ids: str = Query(..., description="Comma-separated place IDs"),
    db: Session = Depends(get_db),
):
    ids = [pid.strip() for pid in place_ids.split(",") if pid.strip()]
    places = db.query(Place).filter(Place.id.in_(ids)).all()

    if not places:
        return {"error": "No valid places found", "route": []}

    route = generate_exploration_route(places)

    return {
        "total_places": len(route),
        "route": [
            {
                "id": p.id, "name": p.name, "category": p.category,
                "latitude": p.latitude, "longitude": p.longitude,
                "avg_visit_minutes": p.avg_visit_minutes,
                "recommended_day_part": p.recommended_day_part,
            }
            for p in route
        ],
        "coordinates": [[p.latitude, p.longitude] for p in route],
    }
