"""
Yatra — Main FastAPI Application
Run: uvicorn main:app --reload --port 8000
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from models.database import init_db
from database.seed import seed_database
from routers import regions, places, hotels, restaurants, itinerary, travel_cost, route


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    seed_database()
    print("🏔️  Yatra API ready — database seeded")
    yield
    print("👋 Shutting down")


app = FastAPI(
    title="Yatra — Travel Itinerary Builder",
    description="Plan exploration trips from Kolkata to North Bengal, Darjeeling, Sikkim & beyond",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(regions.router, prefix="/api", tags=["Regions"])
app.include_router(places.router, prefix="/api", tags=["Places"])
app.include_router(hotels.router, prefix="/api", tags=["Hotels"])
app.include_router(restaurants.router, prefix="/api", tags=["Restaurants"])
app.include_router(itinerary.router, prefix="/api", tags=["Itinerary"])
app.include_router(travel_cost.router, prefix="/api", tags=["Travel Cost"])
app.include_router(route.router, prefix="/api", tags=["Route"])


@app.get("/")
def root():
    return {"app": "Yatra", "version": "1.0.0", "docs": "/docs"}


@app.get("/api/health")
def health():
    return {"status": "ok"}
