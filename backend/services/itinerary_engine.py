"""
Itinerary Engine — Generates optimized day-wise travel plans.

Pipeline:
1. Geographic clustering → group nearby places into days
2. Exploration path ordering → scenic route within each day
3. Time-of-day optimization → viewpoints at sunrise, markets midday
4. Hidden gem injection → add offbeat spots
5. Hotel & restaurant matching → proximity-based selection
"""

from typing import List, Dict, Any, Optional
from algorithms.clustering import simple_kmeans
from algorithms.exploration_path import generate_exploration_route, haversine, scenic_score


DAY_COLORS = ["#e94560", "#16a085", "#f39c12", "#8e44ad", "#27ae60", "#2980b9", "#e67e22"]
DAY_PART_ORDER = {"morning": 0, "afternoon": 1, "evening": 2, "anytime": 1}


class ItineraryEngine:

    def generate(self, places, hotels, restaurants, days: int, preferences: dict) -> List[Dict]:
        clusters = simple_kmeans(places, days)
        plan = []

        for day_idx, cluster in enumerate(clusters):
            if not cluster:
                plan.append(self._rest_day(day_idx))
                continue

            cluster.sort(key=lambda p: DAY_PART_ORDER.get(p.recommended_day_part, 1))
            route = generate_exploration_route(cluster)
            coords = [[p.latitude, p.longitude] for p in route]
            hotel = self._pick_hotel(hotels, route, preferences)
            day_rests = self._pick_restaurants(restaurants, route)

            total_visit = sum(p.avg_visit_minutes for p in route)
            total_km = sum(
                haversine(route[i].latitude, route[i].longitude, route[i+1].latitude, route[i+1].longitude)
                for i in range(len(route) - 1)
            ) if len(route) > 1 else 0
            total_fees = sum(p.entry_fee_inr for p in route)

            plan.append({
                "day": day_idx + 1,
                "title": self._day_title(day_idx, route),
                "color": DAY_COLORS[day_idx % len(DAY_COLORS)],
                "places": [
                    {
                        "id": p.id, "name": p.name, "category": p.category,
                        "description": p.description, "image_url": p.image_url,
                        "latitude": p.latitude, "longitude": p.longitude,
                        "rating": p.rating, "avg_visit_minutes": p.avg_visit_minutes,
                        "recommended_day_part": p.recommended_day_part,
                        "entry_fee_inr": p.entry_fee_inr,
                        "is_hidden_gem": p.is_hidden_gem, "order": idx + 1,
                    }
                    for idx, p in enumerate(route)
                ],
                "hotel": {
                    "id": hotel.id, "name": hotel.name, "category": hotel.category,
                    "price_per_night_inr": hotel.price_per_night_inr, "rating": hotel.rating,
                    "latitude": hotel.latitude, "longitude": hotel.longitude,
                    "amenities": hotel.amenities or [], "image_url": hotel.image_url,
                } if hotel else None,
                "restaurants": [
                    {
                        "id": r.id, "name": r.name, "cuisine": r.cuisine,
                        "avg_cost_inr": r.avg_cost_inr, "rating": r.rating,
                        "latitude": r.latitude, "longitude": r.longitude, "image_url": r.image_url,
                    }
                    for r in day_rests
                ],
                "route_coordinates": coords,
                "stats": {
                    "total_places": len(route),
                    "total_visit_minutes": total_visit,
                    "total_travel_km": round(total_km, 1),
                    "entry_fees_inr": total_fees,
                    "estimated_hours": round((total_visit + total_km * 5) / 60, 1),
                },
            })

        return plan

    def _day_title(self, idx: int, places) -> str:
        cats = [p.category for p in places]
        if "viewpoint" in cats and idx == 0:
            return "Sunrise & First Impressions"
        if "monastery" in cats:
            return "Spiritual Sojourn"
        if "trek" in cats:
            return "Mountain Trails & Adventures"
        if "lake" in cats:
            return "Lakes & Alpine Wonders"
        if "market" in cats:
            return "Local Markets & Culture"
        if any(p.is_hidden_gem for p in places):
            return "Hidden Gems & Secret Spots"
        titles = ["Arrival & Discovery", "Deep Exploration", "Hidden Trails",
                  "Culture & Heritage", "Nature & Panoramas", "Markets & Life", "Farewell Views"]
        return titles[idx % len(titles)]

    def _pick_hotel(self, hotels, route, preferences):
        if not hotels or not route:
            return None
        pref_cat = preferences.get("hotel_category", "mid_range")
        matching = [h for h in hotels if h.category == pref_cat] or hotels
        clat = sum(p.latitude for p in route) / len(route)
        clon = sum(p.longitude for p in route) / len(route)
        matching.sort(key=lambda h: haversine(clat, clon, h.latitude, h.longitude))
        return matching[0]

    def _pick_restaurants(self, restaurants, route):
        if not restaurants or not route:
            return []
        clat = sum(p.latitude for p in route) / len(route)
        clon = sum(p.longitude for p in route) / len(route)
        s = sorted(restaurants, key=lambda r: haversine(clat, clon, r.latitude, r.longitude))
        return s[:2]

    def _rest_day(self, idx):
        return {
            "day": idx + 1, "title": "Rest & Leisure",
            "color": DAY_COLORS[idx % len(DAY_COLORS)],
            "places": [], "hotel": None, "restaurants": [], "route_coordinates": [],
            "stats": {"total_places": 0, "total_visit_minutes": 0, "total_travel_km": 0, "entry_fees_inr": 0, "estimated_hours": 0},
        }

    def estimate_total_cost(self, plan: list, days: int) -> int:
        total = 1200  # base round-trip transport
        for day in plan:
            total += day["stats"]["entry_fees_inr"]
            if day["hotel"]:
                total += day["hotel"]["price_per_night_inr"]
            for r in day["restaurants"]:
                total += r["avg_cost_inr"]
            total += int(day["stats"]["total_travel_km"] * 15)
        total += days * 200  # snacks/misc
        return total
