"""
Simulated cost estimation engine for travel pricing.
"""


class CostEstimator:

    TRANSPORT = {
        "Darjeeling": {"flight": (4500, 1.5), "train": (650, 10), "bus": (800, 14), "shared_cab": (1200, 12)},
        "Sikkim": {"flight": (5000, 2), "train": (700, 12), "bus": (900, 16), "shared_cab": (1500, 14)},
        "Kalimpong": {"flight": (4500, 2), "train": (600, 11), "shared_cab": (1100, 12)},
        "Dooars": {"train": (500, 8), "bus": (600, 10), "shared_cab": (1000, 9)},
        "North Bengal": {"train": (550, 9), "shared_cab": (1300, 11)},
    }

    HOTEL_AVG = {"budget": 1000, "mid_range": 3500, "luxury": 9000}
    FOOD_PD = {"budget": 500, "mid_range": 800, "luxury": 1500}

    def estimate(self, destination, days, transport_mode="train", hotel_category="mid_range", budget="mid_range"):
        t = self.TRANSPORT.get(destination, {}).get(transport_mode, (1000, 10))
        transport_rt = t[0] * 2
        hotel_pn = self.HOTEL_AVG.get(hotel_category, 3500)
        hotel_total = hotel_pn * max(1, days - 1)
        food = self.FOOD_PD.get(budget, 800) * days
        local = 500 * days
        sight = 300 * days
        total = transport_rt + hotel_total + food + local + sight

        return {
            "destination": destination, "days": days,
            "transport": {"mode": transport_mode, "one_way": t[0], "round_trip": transport_rt, "duration_hours": t[1]},
            "accommodation": {"category": hotel_category, "per_night": hotel_pn, "nights": max(1, days-1), "total": hotel_total},
            "food": {"per_day": self.FOOD_PD.get(budget, 800), "total": food},
            "local_transport": {"per_day": 500, "total": local},
            "sightseeing": {"per_day": 300, "total": sight},
            "total_estimated_inr": total,
            "per_day_inr": round(total / days),
        }
