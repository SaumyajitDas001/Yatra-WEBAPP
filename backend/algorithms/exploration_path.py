"""
Exploration Path Algorithm

Creates scenic exploration routes instead of shortest paths.
A → small_attraction → viewpoint → B → cafe → C
"""

import math


def haversine(lat1, lon1, lat2, lon2):
    """Distance between two points in km."""
    R = 6371
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    a = math.sin(dlat / 2) ** 2 + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlon / 2) ** 2
    return R * 2 * math.asin(math.sqrt(a))


def scenic_score(place):
    """Calculate scenic priority score."""
    score = place.rating * 20
    bonuses = {"viewpoint": 25, "monastery": 20, "lake": 22, "trek": 15, "cafe": 10}
    score += bonuses.get(place.category, 5)
    if place.is_hidden_gem:
        score += 30
    if place.altitude_meters > 2000:
        score += 15
    elif place.altitude_meters > 1500:
        score += 8
    return score


def generate_exploration_route(places) -> list:
    """
    Greedy nearest-neighbor with scenic bias.
    Prioritizes scenic value over pure distance optimization.
    """
    if len(places) <= 2:
        return list(places)

    scored = [(scenic_score(p), p) for p in places]
    scored.sort(key=lambda x: -x[0])

    morning = [(s, p) for s, p in scored if p.recommended_day_part == "morning"]
    start = morning[0][1] if morning else scored[0][1]

    route = [start]
    remaining = [p for p in places if p.id != start.id]

    while remaining:
        cur = route[-1]
        best, best_combined = None, float("inf")

        for p in remaining:
            dist = haversine(cur.latitude, cur.longitude, p.latitude, p.longitude)
            combined = dist * 10 - scenic_score(p)
            if p.is_hidden_gem and dist < 5:
                combined -= 50
            if combined < best_combined:
                best_combined = combined
                best = p

        route.append(best)
        remaining = [p for p in remaining if p.id != best.id]

    return route
