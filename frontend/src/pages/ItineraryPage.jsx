import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Clock, Star, Navigation, Wallet, ChevronDown, Gem, Share2, Play, Pause, RotateCcw, Car, MapPin } from "lucide-react";
import { MapContainer, TileLayer, Marker, Polyline, Popup, useMap, Tooltip, CircleMarker } from "react-leaflet";
import L from "leaflet";
import { useTrip } from "../App";
import { PageTransition } from "../components/shared/Shared";
import { CATEGORY_ICONS, DAY_COLORS, formatDuration, formatCurrency } from "../utils/constants";
import { useDailyRoute } from "../hooks/useDailyRoute";
import { useRouteAnimation } from "../hooks/useRouteAnimation";

/* ═══ ICONS ═══ */

function createIcon(num, color) {
  return L.divIcon({ className: "",
    html: `<div class="day-marker" style="background:${color}">${num}</div>`,
    iconSize: [38, 38], iconAnchor: [19, 19] });
}

function createHotelIcon() {
  return L.divIcon({ className: "",
    html: `<div class="day-marker" style="background:#f59e0b;font-size:16px">🏨</div>`,
    iconSize: [38, 38], iconAnchor: [19, 19] });
}

function createCarIcon() {
  return L.divIcon({ className: "",
    html: `<div style="width:28px;height:28px;background:#e94560;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:14px;box-shadow:0 0 20px rgba(233,69,96,0.6),0 4px 12px rgba(0,0,0,0.5);border:2px solid white;animation:pulse 1.5s infinite">🚗</div>`,
    iconSize: [28, 28], iconAnchor: [14, 14] });
}

/* ═══ MAP CONTROLLER ═══ */

function MapFit({ bounds }) {
  const map = useMap();
  useEffect(() => {
    if (bounds?.length > 1) map.fitBounds(L.latLngBounds(bounds), { padding: [60, 60], maxZoom: 14, animate: true, duration: 0.8 });
    else if (bounds?.length === 1) map.setView(bounds[0], 13, { animate: true });
  }, [bounds, map]);
  return null;
}

/* Follow vehicle on map */
function FollowVehicle({ position, isPlaying }) {
  const map = useMap();
  useEffect(() => {
    if (isPlaying && position) map.panTo(position, { animate: true, duration: 0.3 });
  }, [position, isPlaying, map]);
  return null;
}

/* ═══ PLACE MARKER WITH HOVER TOOLTIP ═══ */

function PlaceMarker({ place, dayNum, color, onHover }) {
  return (
    <Marker position={[place.latitude, place.longitude]} icon={createIcon(dayNum, color)}
      eventHandlers={{ mouseover: () => onHover?.(place), mouseout: () => onHover?.(null) }}>
      <Tooltip direction="top" offset={[0, -24]} opacity={1} permanent={false}
        className="!bg-transparent !border-0 !shadow-none !p-0">
        <div className="bg-[rgba(8,11,20,0.95)] backdrop-blur-xl border border-white/10 rounded-2xl p-4 min-w-[220px] max-w-[280px] shadow-2xl">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg bg-cover bg-center flex-shrink-0" style={{ backgroundImage: `url(${place.image_url})` }} />
            <div>
              <p className="text-white text-sm font-semibold">{place.name}</p>
              <p className="text-white/40 text-[10px]">{CATEGORY_ICONS[place.category]} {place.category.replace("_", " ")}</p>
            </div>
          </div>
          <div className="flex gap-3 text-[10px] text-white/30">
            <span className="flex items-center gap-1"><Star size={9} className="text-amber-400" />{place.rating}</span>
            <span className="flex items-center gap-1"><Clock size={9} />{formatDuration(place.avg_visit_minutes)}</span>
            {place.entry_fee_inr > 0 && <span>{formatCurrency(place.entry_fee_inr)}</span>}
          </div>
          {place.is_hidden_gem && <div className="mt-2 flex items-center gap-1 text-[10px] text-amber-400"><Gem size={9} />Hidden Gem</div>}
        </div>
      </Tooltip>
      <Popup className="!rounded-2xl"><div className="p-4 font-body">
        <p className="text-sm font-semibold text-white">{place.name}</p>
        <p className="text-xs text-white/40 mt-1">{place.description}</p>
      </div></Popup>
    </Marker>
  );
}

/* ═══ MAIN PAGE ═══ */

export default function ItineraryPage() {
  const navigate = useNavigate();
  const { state, dispatch } = useTrip();
  const [activeTab, setActiveTab] = useState("overview");
  const [activeDay, setActiveDay] = useState(null);
  const [expandedDay, setExpandedDay] = useState(0);
  const [hoveredPlace, setHoveredPlace] = useState(null);
  const [isNavigating, setIsNavigating] = useState(false);

  const it = state.itinerary;
  useEffect(() => { if (!it) navigate("/", { replace: true }); }, [it, navigate]);
  if (!it) return null;

  const plan = it.plan || [];

  // OSRM road routes
  const { routes, loading: routeLoading } = useDailyRoute(plan, activeDay);
  const activeRoute = activeDay !== null ? routes[activeDay] : null;

  // Vehicle animation
  const { position: vehiclePos, progress, traveledCoords, remainingCoords, reset: resetAnim, isComplete }
    = useRouteAnimation(activeRoute?.coords, isNavigating, 80);

  const allCoords = useMemo(() => {
    const c = []; plan.forEach((d) => d.places?.forEach((p) => c.push([p.latitude, p.longitude]))); return c;
  }, [plan]);

  const dayCoords = useMemo(() => {
    if (activeDay === null) return allCoords;
    const day = plan[activeDay];
    const coords = day?.places?.map((p) => [p.latitude, p.longitude]) || [];
    if (day?.hotel) { coords.unshift([day.hotel.latitude, day.hotel.longitude]); coords.push([day.hotel.latitude, day.hotel.longitude]); }
    return coords;
  }, [activeDay, plan, allCoords]);

  const center = allCoords.length
    ? [allCoords.reduce((s, c) => s + c[0], 0) / allCoords.length, allCoords.reduce((s, c) => s + c[1], 0) / allCoords.length]
    : [27.04, 88.26];

  // Compute next stop info for navigation panel
  const nextStopInfo = useMemo(() => {
    if (!activeRoute || activeDay === null) return null;
    const day = plan[activeDay];
    const totalLegs = activeRoute.legs?.length || 0;
    const currentLeg = Math.min(Math.floor(progress * totalLegs), totalLegs - 1);
    const leg = activeRoute.legs?.[currentLeg];
    return leg ? { ...leg, legIndex: currentLeg, totalLegs } : null;
  }, [activeRoute, activeDay, progress, plan]);

  return (
    <PageTransition>
      <div className="min-h-screen flex flex-col lg:flex-row">
        {/* ═══ MAP PANEL ═══ */}
        <div className="relative h-[50vh] lg:h-screen lg:flex-1 lg:sticky lg:top-0">
          <MapContainer center={center} zoom={12} className="h-full w-full z-0" zoomControl={false} attributionControl={false}>
            <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" maxZoom={19} />
            <MapFit bounds={activeRoute?.coords?.length > 1 ? activeRoute.coords : dayCoords} />
            {isNavigating && vehiclePos && <FollowVehicle position={vehiclePos} isPlaying={isNavigating} />}

            {/* ── ROAD ROUTES ── */}
            {plan.map((day, di) => {
              if (activeDay !== null && activeDay !== di) return null;
              const osrmRoute = routes[di];
              const coords = osrmRoute?.coords || day.route_coordinates || day.places?.map((p) => [p.latitude, p.longitude]) || [];
              if (coords.length < 2) return null;

              const isActive = activeDay === di;
              const color = day.color || DAY_COLORS[di];

              return (
                <React.Fragment key={`route-${di}`}>
                  {/* Road shadow */}
                  <Polyline positions={coords} pathOptions={{ color: "#000000", weight: isActive ? 10 : 6, opacity: 0.3, lineCap: "round", lineJoin: "round" }} />
                  {/* Main road */}
                  <Polyline positions={coords} pathOptions={{ color: isActive ? color : color, weight: isActive ? 5 : 3, opacity: isActive ? 0.9 : 0.4, lineCap: "round", lineJoin: "round" }} />
                  {/* Center line */}
                  {isActive && <Polyline positions={coords} pathOptions={{ color: "#ffffff", weight: 1.5, opacity: 0.25, lineCap: "round", dashArray: "8 12" }} />}

                  {/* Traveled portion (green highlight when navigating) */}
                  {isActive && isNavigating && traveledCoords.length > 1 && (
                    <Polyline positions={traveledCoords} pathOptions={{ color: "#22c55e", weight: 5, opacity: 0.8, lineCap: "round", lineJoin: "round" }} />
                  )}
                </React.Fragment>
              );
            })}

            {/* ── HOTEL MARKERS ── */}
            {plan.map((day, di) => {
              if (activeDay !== null && activeDay !== di) return null;
              if (!day.hotel) return null;
              return (
                <Marker key={`hotel-${di}`} position={[day.hotel.latitude, day.hotel.longitude]} icon={createHotelIcon()}>
                  <Tooltip direction="top" offset={[0, -24]} opacity={1} className="!bg-transparent !border-0 !shadow-none !p-0">
                    <div className="bg-[rgba(8,11,20,0.95)] backdrop-blur-xl border border-amber-500/20 rounded-2xl p-3 min-w-[180px] shadow-2xl">
                      <p className="text-white text-sm font-semibold">🏨 {day.hotel.name}</p>
                      <p className="text-white/40 text-[10px] mt-1">{day.hotel.category.replace("_"," ")} · {formatCurrency(day.hotel.price_per_night_inr)}/night</p>
                    </div>
                  </Tooltip>
                </Marker>
              );
            })}

            {/* ── PLACE MARKERS ── */}
            {plan.map((day, di) =>
              (activeDay !== null && activeDay !== di) ? null :
              day.places?.map((place, pi) => (
                <PlaceMarker key={place.id} place={place} dayNum={pi + 1}
                  color={day.color || DAY_COLORS[di]} onHover={setHoveredPlace} />
              ))
            )}

            {/* ── VEHICLE MARKER ── */}
            {isNavigating && vehiclePos && (
              <Marker position={vehiclePos} icon={createCarIcon()} zIndexOffset={10000} />
            )}
          </MapContainer>

          {/* ── MAP OVERLAY CONTROLS ── */}
          <div className="absolute top-5 left-5 z-[1000] flex gap-2">
            <button onClick={() => navigate("/")}
              className="glass-dark rounded-xl w-10 h-10 flex items-center justify-center hover:bg-white/10 transition-all active:scale-90 text-sm">←</button>
          </div>
          <div className="absolute top-5 right-5 z-[1000] flex gap-2">
            <button onClick={() => { if (navigator.share) navigator.share({ title: `${it.days}-Day ${it.destination} Trip` }).catch(() => {}); }}
              className="glass-dark rounded-xl w-10 h-10 flex items-center justify-center hover:bg-white/10 transition-all">
              <Share2 size={15} />
            </button>
            <button onClick={() => navigate("/cost")}
              className="glass-dark rounded-xl px-5 py-2.5 flex items-center gap-2 text-sm font-medium hover:bg-white/10 transition-all">
              <Wallet size={15} className="text-yatra-coral" />{formatCurrency(it.total_cost_inr)}
            </button>
          </div>

          {/* ── NAVIGATION CONTROLS (when a day is selected) ── */}
          {activeDay !== null && activeRoute && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              className="absolute bottom-5 left-5 right-5 z-[1000]">

              {/* Route info bar */}
              <div className="glass-dark rounded-2xl p-4 mb-3">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold"
                      style={{ background: plan[activeDay]?.color || DAY_COLORS[activeDay] }}>
                      {activeDay + 1}
                    </div>
                    <div>
                      <p className="text-sm font-semibold">Day {activeDay + 1} Route</p>
                      <p className="text-[10px] text-white/35">{activeRoute.distance} km · ~{activeRoute.duration} min drive</p>
                    </div>
                  </div>

                  {/* Play / Pause / Reset controls */}
                  <div className="flex items-center gap-2">
                    <button onClick={() => { if (isComplete) { resetAnim(); } setIsNavigating(!isNavigating); }}
                      className="w-9 h-9 rounded-full bg-yatra-coral flex items-center justify-center hover:bg-yatra-coral/80 transition-all active:scale-90">
                      {isNavigating && !isComplete ? <Pause size={14} /> : <Play size={14} className="ml-0.5" />}
                    </button>
                    {(isNavigating || isComplete) && (
                      <button onClick={() => { setIsNavigating(false); resetAnim(); }}
                        className="w-9 h-9 rounded-full glass-strong flex items-center justify-center hover:bg-white/15 transition-all active:scale-90">
                        <RotateCcw size={13} />
                      </button>
                    )}
                  </div>
                </div>

                {/* Progress bar */}
                <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                  <motion.div className="h-full rounded-full" animate={{ width: `${progress * 100}%` }}
                    style={{ background: plan[activeDay]?.color || DAY_COLORS[activeDay] }} transition={{ duration: 0.3 }} />
                </div>

                {/* Next stop info */}
                {nextStopInfo && isNavigating && (
                  <div className="mt-3 flex items-center gap-3 text-xs">
                    <Navigation size={12} className="text-yatra-coral" />
                    <span className="text-white/50">Next:</span>
                    <span className="text-white/80 font-medium">{nextStopInfo.to}</span>
                    <span className="text-white/30 ml-auto">{nextStopInfo.distance} km · ~{nextStopInfo.duration} min</span>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* ── HOVERED PLACE INFO (when not navigating) ── */}
          <AnimatePresence>
            {hoveredPlace && !isNavigating && activeDay === null && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}
                className="absolute bottom-5 left-5 right-5 z-[1000] glass-dark rounded-2xl p-4 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-cover bg-center flex-shrink-0" style={{ backgroundImage: `url(${hoveredPlace.image_url})` }} />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm truncate">{hoveredPlace.name}</p>
                  <p className="text-xs text-white/40">{CATEGORY_ICONS[hoveredPlace.category]} {hoveredPlace.category.replace("_"," ")} · ★{hoveredPlace.rating}</p>
                </div>
                <p className="text-xs text-white/30">{formatDuration(hoveredPlace.avg_visit_minutes)}</p>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-[#080b14] to-transparent z-[500] lg:hidden pointer-events-none" />
        </div>

        {/* ═══ CONTENT PANEL ═══ */}
        <div className="lg:w-[480px] xl:w-[540px] lg:h-screen lg:overflow-y-auto lg:border-l lg:border-white/5 flex-shrink-0 bg-[rgba(8,11,20,0.5)] lg:backdrop-blur-xl">
          <div className="px-6 lg:px-8 pt-6 lg:pt-8 pb-4">
            <h1 className="font-display text-2xl lg:text-3xl font-bold">{it.days}-Day {it.destination} Trip</h1>
            <p className="text-sm text-white/35 mt-1">{it.days} days, {it.days - 1} nights</p>
          </div>

          {/* Day tabs */}
          <div className="flex gap-1.5 px-6 lg:px-8 mb-5 overflow-x-auto scrollbar-hide">
            <button onClick={() => { setActiveTab("overview"); setActiveDay(null); setIsNavigating(false); }}
              className={`px-5 py-2.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all
                ${activeTab === "overview" ? "bg-white/10 text-white" : "text-white/30 hover:text-white/50"}`}>Overview</button>
            {plan.map((d, i) => (
              <button key={i} onClick={() => { setActiveTab("day"); setActiveDay(i); setExpandedDay(i); setIsNavigating(false); resetAnim?.(); }}
                className={`px-5 py-2.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all flex items-center gap-2
                  ${activeTab === "day" && activeDay === i ? "bg-white/10 text-white" : "text-white/30 hover:text-white/50"}`}>
                <div className="w-2.5 h-2.5 rounded-full" style={{ background: d.color || DAY_COLORS[i] }} />Day {d.day}
                {routes[i] && <span className="text-[9px] text-white/20 ml-1">{routes[i].distance}km</span>}
              </button>
            ))}
          </div>

          <div className="section-line mx-6 lg:mx-8 mb-5" />

          {/* Route loading indicator */}
          {routeLoading && activeDay !== null && (
            <div className="px-6 lg:px-8 mb-4">
              <div className="flex items-center gap-2 text-xs text-white/30">
                <div className="w-3 h-3 border border-white/20 border-t-yatra-coral rounded-full animate-spin" />
                Fetching road route...
              </div>
            </div>
          )}

          {/* Route stats card */}
          {activeDay !== null && activeRoute && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className="mx-6 lg:mx-8 mb-5 glass rounded-2xl p-4">
              <div className="flex items-center gap-3 mb-3">
                <Car size={16} className="text-yatra-coral" />
                <p className="text-xs font-medium text-white/50">Road Navigation</p>
              </div>
              <div className="grid grid-cols-3 gap-3 text-center">
                <div><p className="font-display text-lg font-bold">{activeRoute.distance}<span className="text-xs text-white/30 ml-0.5">km</span></p><p className="text-[10px] text-white/25">Total Distance</p></div>
                <div><p className="font-display text-lg font-bold">{activeRoute.duration}<span className="text-xs text-white/30 ml-0.5">min</span></p><p className="text-[10px] text-white/25">Drive Time</p></div>
                <div><p className="font-display text-lg font-bold">{activeRoute.legs?.length || 0}</p><p className="text-[10px] text-white/25">Stops</p></div>
              </div>
              {/* Leg details */}
              {activeRoute.legs?.length > 0 && (
                <div className="mt-3 pt-3 border-t border-white/5 space-y-1.5">
                  {activeRoute.legs.map((leg, li) => (
                    <div key={li} className="flex items-center gap-2 text-[10px]">
                      <div className="w-4 h-4 rounded-full bg-white/5 flex items-center justify-center text-[8px]">{li + 1}</div>
                      <span className="text-white/40 truncate flex-1">{leg.from} → {leg.to}</span>
                      <span className="text-white/25">{leg.distance}km · {leg.duration}min</span>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {/* Content */}
          <div className="px-6 lg:px-8 pb-24 lg:pb-8">
            <AnimatePresence mode="wait">
              {activeTab === "overview" ? (
                <motion.div key="overview" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                  <p className="text-xs text-white/25 font-medium tracking-[0.2em] uppercase mb-5">🗺️ Itinerary Overview</p>
                  {plan.map((day, di) => (
                    <motion.div key={di} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: di * 0.05 }} className="mb-5">
                      <button onClick={() => setExpandedDay(expandedDay === di ? -1 : di)} className="w-full flex items-center gap-4 mb-2 group">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold text-white"
                          style={{ background: day.color || DAY_COLORS[di] }}>{day.day}</div>
                        <div className="flex-1 text-left">
                          <p className="font-display text-lg font-semibold">Day {day.day}</p>
                          <p className="text-xs text-white/30">{day.title}</p>
                        </div>
                        {routes[di] && <span className="text-[10px] text-white/20 mr-2">{routes[di].distance}km</span>}
                        <ChevronDown size={16} className={`text-white/20 transition-transform ${expandedDay === di ? "rotate-180" : ""}`} />
                      </button>
                      <AnimatePresence>
                        {expandedDay === di && (
                          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.3 }} className="overflow-hidden ml-14">
                            <p className="text-sm text-white/35 leading-relaxed">{day.places?.map((p) => p.name).join(" → ")}</p>
                            <div className="flex gap-4 mt-2.5 text-xs text-white/20">
                              <span>{day.stats?.total_places} spots</span>
                              <span>{formatDuration(day.stats?.total_visit_minutes || 0)}</span>
                              <span>{routes[di]?.distance || day.stats?.total_travel_km} km</span>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  ))}
                </motion.div>
              ) : (
                <motion.div key={`day-${activeDay}`} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                  {activeDay !== null && plan[activeDay] && <DayDetail day={plan[activeDay]} dayIndex={activeDay} />}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="px-6 lg:px-8 pb-8 hidden lg:block">
            <button onClick={() => { dispatch({ type: "RESET" }); navigate("/"); }}
              className="w-full py-3.5 rounded-2xl glass text-sm text-white/50 hover:text-white/70 hover:bg-white/5 transition-all flex items-center justify-center gap-2">
              ✨ Plan Another Trip
            </button>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}

/* ═══ DAY DETAIL ═══ */

function DayDetail({ day, dayIndex }) {
  const color = day.color || DAY_COLORS[dayIndex];
  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold" style={{ background: color }}>{day.day}</div>
        <div><h3 className="font-display text-xl font-semibold">Day {day.day}</h3><p className="text-xs text-white/35">{day.title}</p></div>
      </div>

      <div className="space-y-1">
        {day.places?.map((place, pi) => (
          <motion.div key={place.id} initial={{ opacity: 0, x: 15 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: pi * 0.05 }}>
            <div className="flex gap-3 pb-4">
              <div className="flex flex-col items-center w-10 flex-shrink-0">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold text-white" style={{ background: color }}>{pi + 1}</div>
                {pi < day.places.length - 1 && <div className="w-px flex-1 mt-1 opacity-15" style={{ background: color }} />}
              </div>
              <div className="flex-1 glass-card rounded-2xl p-4 flex gap-4 !transform-none">
                <div className="w-16 h-16 rounded-xl bg-cover bg-center flex-shrink-0" style={{ backgroundImage: `url(${place.image_url})` }} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold truncate">{place.name}</span>
                    {place.is_hidden_gem && <Gem size={12} className="text-amber-400" />}
                  </div>
                  <div className={`badge badge-${place.category} mt-1.5 scale-90 origin-left`}>
                    {CATEGORY_ICONS[place.category]} {place.category.replace("_", " ")}
                  </div>
                  <div className="flex items-center gap-3 mt-2 text-[11px] text-white/25">
                    <span className="flex items-center gap-1"><Star size={10} className="text-amber-400" />{place.rating}</span>
                    <span className="flex items-center gap-1"><Clock size={10} />{formatDuration(place.avg_visit_minutes)}</span>
                    {place.entry_fee_inr > 0 && <span>{formatCurrency(place.entry_fee_inr)}</span>}
                  </div>
                </div>
              </div>
            </div>
            {pi < day.places.length - 1 && (
              <div className="ml-14 mb-3 flex items-center gap-2 text-[10px] text-white/15">
                <Navigation size={9} /><span>Travel to next stop</span>
              </div>
            )}
          </motion.div>
        ))}
      </div>

      {day.hotel && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="mt-5 glass rounded-2xl p-5">
          <p className="text-xs text-white/25 font-medium mb-3">🏨 Stay</p>
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-xl bg-cover bg-center" style={{ backgroundImage: `url(${day.hotel.image_url})` }} />
            <div><p className="text-sm font-semibold">{day.hotel.name}</p>
              <p className="text-xs text-white/35">{day.hotel.category.replace("_"," ")} · {formatCurrency(day.hotel.price_per_night_inr)}/night</p></div>
          </div>
        </motion.div>
      )}

      {day.restaurants?.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} className="mt-3 glass rounded-2xl p-5">
          <p className="text-xs text-white/25 font-medium mb-3">🍽️ Eat</p>
          <div className="space-y-3">
            {day.restaurants.map((r) => (
              <div key={r.id} className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-lg bg-cover bg-center" style={{ backgroundImage: `url(${r.image_url})` }} />
                <div><p className="text-sm font-medium">{r.name}</p><p className="text-[11px] text-white/30">{r.cuisine} · {formatCurrency(r.avg_cost_inr)}</p></div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="mt-5 grid grid-cols-4 gap-2">
        {[{ l: "Places", v: day.stats?.total_places || 0 }, { l: "Time", v: formatDuration(day.stats?.total_visit_minutes || 0) },
          { l: "Distance", v: `${day.stats?.total_travel_km || 0}km` }, { l: "Fees", v: formatCurrency(day.stats?.entry_fees_inr || 0) }
        ].map((s) => (
          <div key={s.l} className="glass rounded-xl py-3 text-center">
            <p className="text-sm font-semibold">{s.v}</p><p className="text-[10px] text-white/25">{s.l}</p>
          </div>
        ))}
      </motion.div>
    </div>
  );
}
