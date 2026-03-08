from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from models.database import get_db, Region
from schemas.models import RegionOut

router = APIRouter()


@router.get("/regions", response_model=List[RegionOut])
def get_regions(db: Session = Depends(get_db)):
    return db.query(Region).all()


@router.get("/regions/{region_id}", response_model=RegionOut)
def get_region(region_id: str, db: Session = Depends(get_db)):
    r = db.query(Region).filter(Region.id == region_id).first()
    if not r:
        r = db.query(Region).filter(Region.name.ilike(f"%{region_id}%")).first()
    if not r:
        raise HTTPException(404, "Region not found")
    return r
