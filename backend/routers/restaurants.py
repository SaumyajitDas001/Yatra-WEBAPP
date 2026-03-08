from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import List, Optional

from models.database import get_db, Restaurant, Region
from schemas.models import RestaurantOut

router = APIRouter()


@router.get("/restaurants", response_model=List[RestaurantOut])
def get_restaurants(
    region: Optional[str] = Query(None),
    cuisine: Optional[str] = Query(None),
    max_cost: Optional[int] = Query(None),
    db: Session = Depends(get_db),
):
    q = db.query(Restaurant)
    if region:
        r = db.query(Region).filter(Region.id == region).first()
        if not r:
            r = db.query(Region).filter(Region.name.ilike(f"%{region}%")).first()
        if r:
            q = q.filter(Restaurant.region_id == r.id)
    if cuisine:
        q = q.filter(Restaurant.cuisine.ilike(f"%{cuisine}%"))
    if max_cost is not None:
        q = q.filter(Restaurant.avg_cost_inr <= max_cost)
    return q.order_by(Restaurant.rating.desc()).all()
