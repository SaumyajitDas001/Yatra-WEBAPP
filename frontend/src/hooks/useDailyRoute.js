/**
 * useDailyRoute — Fetches real road routes from OSRM for each itinerary day.
 *
 * Uses: https://router.project-osrm.org/route/v1/driving/
 * Route: Hotel → Place1 → Place2 → ... → Hotel
 * Returns decoded polyline geometry that follows actual roads.
 * Caches results per day to avoid repeated API calls.
 */

import { useState, useEffect, useRef, useCallback } from "react";

// Decode OSRM polyline6 (precision 6) geometry
function decodePolyline(encoded) {
  const points = [];
  let index = 0, lat = 0, lng = 0;
  while (index < encoded.length) {
    let shift = 0, result = 0, byte;
    do { byte = encoded.charCodeAt(index++) - 63; result |= (byte & 0x1f) << shift; shift += 5; } while (byte >= 0x20);
    lat += (result & 1) ? ~(result >> 1) : (result >> 1);
    shift = 0; result = 0;
    do { byte = encoded.charCodeAt(index++) - 63; result |= (byte & 0x1f) << shift; shift += 5; } while (byte >= 0x20);
    lng += (result & 1) ? ~(result >> 1) : (result >> 1);
    points.push([lat / 1e5, lng / 1e5]);
  }
  return points;
}

// Decode OSRM's polyline6 format (precision 1e6)
function decodePolyline6(encoded) {
  const points = [];
  let index = 0, lat = 0, lng = 0;
  while (index < encoded.length) {
    let shift = 0, result = 0, byte;
    do { byte = encoded.charCodeAt(index++) - 63; result |= (byte & 0x1f) << shift; shift += 5; } while (byte >= 0x20);
    lat += (result & 1) ? ~(result >> 1) : (result >> 1);
    shift = 0; result = 0;
    do { byte = encoded.charCodeAt(index++) - 63; result |= (byte & 0x1f) << shift; shift += 5; } while (byte >= 0x20);
    lng += (result & 1) ? ~(result >> 1) : (result >> 1);
    points.push([lat / 1e6, lng / 1e6]);
  }
  return points;
}

export function useDailyRoute(plan, activeDay) {
  const [routes, setRoutes] = useState({}); // { dayIndex: { coords, distance, duration, legs } }
  const [loading, setLoading] = useState(false);
  const cache = useRef({});

  const fetchRoute = useCallback(async (dayIndex) => {
    if (cache.current[dayIndex]) {
      setRoutes((prev) => ({ ...prev, [dayIndex]: cache.current[dayIndex] }));
      return;
    }

    const day = plan[dayIndex];
    if (!day?.places?.length || day.places.length < 2) return;

    // Build waypoints: all places in order
    // If hotel exists, prepend and append it (Hotel → P1 → P2 → ... → Hotel)
    const waypoints = [];
    if (day.hotel) {
      waypoints.push([day.hotel.longitude, day.hotel.latitude]);
    }
    day.places.forEach((p) => {
      waypoints.push([p.longitude, p.latitude]);
    });
    if (day.hotel) {
      waypoints.push([day.hotel.longitude, day.hotel.latitude]);
    }

    if (waypoints.length < 2) return;

    const coordsStr = waypoints.map((w) => `${w[0]},${w[1]}`).join(";");
    const url = `https://router.project-osrm.org/route/v1/driving/${coordsStr}?overview=full&geometries=polyline&steps=true`;

    setLoading(true);
    try {
      const res = await fetch(url);
      const data = await res.json();

      if (data.code === "Ok" && data.routes?.[0]) {
        const route = data.routes[0];
        const decoded = decodePolyline(route.geometry);

        // Extract leg info
        const legs = route.legs?.map((leg, i) => ({
          distance: (leg.distance / 1000).toFixed(1), // km
          duration: Math.round(leg.duration / 60), // minutes
          from: i === 0 && day.hotel ? day.hotel.name : day.places[Math.max(0, i - (day.hotel ? 1 : 0))]?.name,
          to: i === route.legs.length - 1 && day.hotel
            ? day.hotel.name
            : day.places[Math.min(day.places.length - 1, i + (day.hotel ? 0 : 1))]?.name,
        })) || [];

        const result = {
          coords: decoded, // [[lat,lng], ...]
          distance: (route.distance / 1000).toFixed(1), // total km
          duration: Math.round(route.duration / 60), // total minutes
          legs,
        };

        cache.current[dayIndex] = result;
        setRoutes((prev) => ({ ...prev, [dayIndex]: result }));
      }
    } catch (err) {
      console.warn("OSRM route fetch failed for day", dayIndex + 1, err);
    }
    setLoading(false);
  }, [plan]);

  // Auto-fetch when activeDay changes
  useEffect(() => {
    if (activeDay !== null) {
      fetchRoute(activeDay);
    }
  }, [activeDay, fetchRoute]);

  // Pre-fetch all routes on mount
  useEffect(() => {
    plan.forEach((_, i) => fetchRoute(i));
  }, [plan, fetchRoute]);

  return { routes, loading, fetchRoute };
}
