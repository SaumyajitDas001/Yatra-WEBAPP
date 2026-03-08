from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional

from models.database import get_db, Place, Region
from schemas.models import PlaceOut

router = APIRouter()


def _resolve_region(db: Session, region_ref: str):
    """Resolve region by ID or name."""
    r = db.query(Region).filter(Region.id == region_ref).first()
    if not r:
        r = db.query(Region).filter(Region.name.ilike(f"%{region_ref}%")).first()
    return r


@router.get("/places", response_model=List[PlaceOut])
def get_places(
    region: Optional[str] = Query(None),
    category: Optional[str] = Query(None),
    hidden_gems: Optional[bool] = Query(None),
    min_rating: Optional[float] = Query(None),
    db: Session = Depends(get_db),
):
    q = db.query(Place)
    if region:
        r = _resolve_region(db, region)
        if r:
            q = q.filter(Place.region_id == r.id)
    if category:
        q = q.filter(Place.category == category)
    if hidden_gems is not None:
        q = q.filter(Place.is_hidden_gem == hidden_gems)
    if min_rating is not None:
        q = q.filter(Place.rating >= min_rating)
    return q.order_by(Place.rating.desc()).all()


@router.get("/places/{place_id}", response_model=PlaceOut)
def get_place(place_id: str, db: Session = Depends(get_db)):
    p = db.query(Place).filter(Place.id == place_id).first()
    if not p:
        raise HTTPException(404, "Place not found")
    return p


@router.get("/places/categories/list")
def get_categories(db: Session = Depends(get_db)):
    cats = db.query(Place.category).distinct().all()
    return [c[0] for c in cats]
