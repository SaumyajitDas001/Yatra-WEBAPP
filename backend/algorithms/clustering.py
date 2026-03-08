"""
Geographic Clustering for grouping places into day-sized clusters.
Pure Python implementation (no numpy/sklearn dependency).
"""

import math


def simple_kmeans(places, k, max_iter=50):
    """Group places into k clusters based on lat/lon proximity."""
    if len(places) <= k:
        clusters = [[p] for p in places]
        while len(clusters) < k:
            clusters.append([])
        return clusters

    sorted_by_lat = sorted(places, key=lambda p: p.latitude)
    step = max(1, len(sorted_by_lat) // k)
    centroids = [
        (sorted_by_lat[min(i * step, len(sorted_by_lat) - 1)].latitude,
         sorted_by_lat[min(i * step, len(sorted_by_lat) - 1)].longitude)
        for i in range(k)
    ]

    assignments = [0] * len(places)

    for _ in range(max_iter):
        new_assignments = []
        for place in places:
            min_dist = float("inf")
            best = 0
            for ci, (clat, clon) in enumerate(centroids):
                dist = math.sqrt((place.latitude - clat) ** 2 + (place.longitude - clon) ** 2)
                if dist < min_dist:
                    min_dist = dist
                    best = ci
            new_assignments.append(best)

        if new_assignments == assignments:
            break
        assignments = new_assignments

        for ci in range(k):
            cp = [places[i] for i in range(len(places)) if assignments[i] == ci]
            if cp:
                centroids[ci] = (
                    sum(p.latitude for p in cp) / len(cp),
                    sum(p.longitude for p in cp) / len(cp),
                )

    clusters = [[] for _ in range(k)]
    for i, place in enumerate(places):
        clusters[assignments[i]].append(place)

    # Redistribute empty clusters
    non_empty = [c for c in clusters if c]
    while len(non_empty) < k:
        largest = max(non_empty, key=len)
        if len(largest) <= 1:
            break
        mid = len(largest) // 2
        non_empty.remove(largest)
        non_empty.append(largest[:mid])
        non_empty.append(largest[mid:])

    while len(non_empty) < k:
        non_empty.append([])

    return non_empty[:k]
