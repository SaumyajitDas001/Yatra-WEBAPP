from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import List, Optional

from models.database import get_db, Hotel, Region
from schemas.models import HotelOut

router = APIRouter()


@router.get("/hotels", response_model=List[HotelOut])
def get_hotels(
    region: Optional[str] = Query(None),
    category: Optional[str] = Query(None),
    max_price: Optional[int] = Query(None),
    db: Session = Depends(get_db),
):
    q = db.query(Hotel)
    if region:
        r = db.query(Region).filter(Region.id == region).first()
        if not r:
            r = db.query(Region).filter(Region.name.ilike(f"%{region}%")).first()
        if r:
            q = q.filter(Hotel.region_id == r.id)
    if category:
        q = q.filter(Hotel.category == category)
    if max_price is not None:
        q = q.filter(Hotel.price_per_night_inr <= max_price)
    return q.order_by(Hotel.rating.desc()).all()
