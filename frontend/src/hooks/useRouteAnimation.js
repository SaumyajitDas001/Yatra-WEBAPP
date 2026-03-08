/**
 * useRouteAnimation — Animates a point along a polyline route.
 * Used to simulate a vehicle traveling along the road.
 */

import { useState, useEffect, useRef, useCallback } from "react";

export function useRouteAnimation(routeCoords, isPlaying = false, speed = 50) {
  // speed = points per second
  const [currentIndex, setCurrentIndex] = useState(0);
  const [position, setPosition] = useState(null);
  const [progress, setProgress] = useState(0); // 0-1
  const animRef = useRef(null);
  const startTimeRef = useRef(null);

  const totalPoints = routeCoords?.length || 0;
  const durationMs = totalPoints > 0 ? (totalPoints / speed) * 1000 : 0;

  useEffect(() => {
    if (!isPlaying || !routeCoords?.length) {
      if (animRef.current) cancelAnimationFrame(animRef.current);
      return;
    }

    startTimeRef.current = performance.now() - (progress * durationMs);

    const animate = (now) => {
      const elapsed = now - startTimeRef.current;
      const pct = Math.min(elapsed / durationMs, 1);
      const idx = Math.floor(pct * (totalPoints - 1));

      setCurrentIndex(idx);
      setPosition(routeCoords[idx]);
      setProgress(pct);

      if (pct < 1) {
        animRef.current = requestAnimationFrame(animate);
      }
    };

    animRef.current = requestAnimationFrame(animate);

    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [isPlaying, routeCoords, speed]);

  const reset = useCallback(() => {
    setCurrentIndex(0);
    setProgress(0);
    setPosition(routeCoords?.[0] || null);
    startTimeRef.current = null;
  }, [routeCoords]);

  // Traveled portion of the route (for progressive drawing)
  const traveledCoords = routeCoords?.slice(0, currentIndex + 1) || [];
  const remainingCoords = routeCoords?.slice(currentIndex) || [];

  return {
    position,        // Current [lat, lng]
    currentIndex,    // Current index in the coords array
    progress,        // 0-1 completion
    traveledCoords,  // Portion already traveled
    remainingCoords, // Portion remaining
    reset,
    isComplete: progress >= 1,
  };
}
