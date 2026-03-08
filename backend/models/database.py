"""
Yatra — Database Models (SQLAlchemy ORM)
"""

from sqlalchemy import (
    Column, String, Float, Integer, Boolean, Text, JSON,
    DateTime, ForeignKey, create_engine
)
from sqlalchemy.orm import declarative_base, relationship, sessionmaker
from datetime import datetime
import uuid
import os

Base = declarative_base()

def _uid():
    return str(uuid.uuid4())


class Region(Base):
    __tablename__ = "regions"
    id = Column(String, primary_key=True, default=_uid)
    name = Column(String(100), nullable=False, unique=True)
    description = Column(Text)
    image_url = Column(String(500))
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    places = relationship("Place", back_populates="region", lazy="selectin")
    hotels = relationship("Hotel", back_populates="region", lazy="selectin")
    restaurants = relationship("Restaurant", back_populates="region", lazy="selectin")


class Place(Base):
    __tablename__ = "places"
    id = Column(String, primary_key=True, default=_uid)
    region_id = Column(String, ForeignKey("regions.id"), nullable=False)
    name = Column(String(200), nullable=False)
    category = Column(String(50), nullable=False)
    description = Column(Text)
    image_url = Column(String(500))
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    rating = Column(Float, default=4.0)
    avg_visit_minutes = Column(Integer, default=60)
    recommended_day_part = Column(String(20), default="anytime")
    altitude_meters = Column(Integer, default=0)
    entry_fee_inr = Column(Integer, default=0)
    is_hidden_gem = Column(Boolean, default=False)
    region = relationship("Region", back_populates="places")


class Hotel(Base):
    __tablename__ = "hotels"
    id = Column(String, primary_key=True, default=_uid)
    region_id = Column(String, ForeignKey("regions.id"), nullable=False)
    name = Column(String(200), nullable=False)
    category = Column(String(20), nullable=False)
    price_per_night_inr = Column(Integer, nullable=False)
    rating = Column(Float, default=4.0)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    amenities = Column(JSON, default=list)
    image_url = Column(String(500))
    region = relationship("Region", back_populates="hotels")


class Restaurant(Base):
    __tablename__ = "restaurants"
    id = Column(String, primary_key=True, default=_uid)
    region_id = Column(String, ForeignKey("regions.id"), nullable=False)
    name = Column(String(200), nullable=False)
    cuisine = Column(String(100))
    avg_cost_inr = Column(Integer, default=300)
    rating = Column(Float, default=4.0)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    image_url = Column(String(500))
    region = relationship("Region", back_populates="restaurants")


class TravelCost(Base):
    __tablename__ = "travel_costs"
    id = Column(String, primary_key=True, default=_uid)
    from_region = Column(String(100), nullable=False)
    to_region = Column(String(100), nullable=False)
    mode = Column(String(20), nullable=False)
    cost_inr = Column(Integer, nullable=False)
    duration_hours = Column(Float, nullable=False)
    frequency = Column(String(50))


class Itinerary(Base):
    __tablename__ = "itineraries"
    id = Column(String, primary_key=True, default=_uid)
    destination = Column(String(100), nullable=False)
    days = Column(Integer, nullable=False)
    preferences = Column(JSON, default=dict)
    plan = Column(JSON, default=list)
    total_cost_inr = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)


# ── Database Engine ──────────────────────────────────────

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./yatra.db")

engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False} if "sqlite" in DATABASE_URL else {},
    echo=False,
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def init_db():
    Base.metadata.create_all(bind=engine)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
