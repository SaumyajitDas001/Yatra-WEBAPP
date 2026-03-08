import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Hotel, Train, Plane, Bus, Car, Sparkles } from "lucide-react";
import { useTrip } from "../App";
import { PageTransition, Header, BottomButton } from "../components/shared/Shared";
import { formatCurrency } from "../utils/constants";

const fadeUp = { initial: { opacity: 0, y: 20 }, animate: (i) => ({ opacity: 1, y: 0, transition: { delay: i * 0.07, duration: 0.5, ease: [0.16, 1, 0.3, 1] } }) };

const HOTELS = [
  { key: "budget", label: "Budget", desc: "Hostels & homestays", price: "₹600–₹1,500/night", icon: "🏠", avg: 1000 },
  { key: "mid_range", label: "Comfort", desc: "3-star hotels & resorts", price: "₹2,500–₹5,000/night", icon: "🏨", avg: 3500 },
  { key: "luxury", label: "Luxury", desc: "Heritage hotels & 5-star", price: "₹7,000–₹15,000/night", icon: "✨", avg: 9000 },
];
const TRANSPORT = [
  { key: "train", label: "Train", icon: Train, desc: "8–12h", color: "#16a085" },
  { key: "flight", label: "Flight", icon: Plane, desc: "1.5–2h", color: "#d94855" },
  { key: "bus", label: "Bus", icon: Bus, desc: "10–16h", color: "#d4a853" },
  { key: "shared_cab", label: "Cab", icon: Car, desc: "9–14h", color: "#8e44ad" },
];
const PACE = [
  { key: "relaxed", label: "Relaxed", icon: "🧘" },
  { key: "balanced", label: "Balanced", icon: "⚖️" },
  { key: "packed", label: "Packed", icon: "🚀" },
];

export default function PreferencesPage() {
  const navigate = useNavigate();
  const { state, dispatch } = useTrip();
  const [hotel, setHotel] = useState(state.preferences.hotel_category || "mid_range");
  const [transport, setTransport] = useState(state.preferences.transport_mode || "train");
  const [pace, setPace] = useState(state.preferences.pace || "balanced");

  const handleContinue = () => {
    dispatch({ type: "SET_PREFERENCES", payload: { hotel_category: hotel, transport_mode: transport, pace } });
    navigate("/generating");
  };

  const rough = (HOTELS.find((h) => h.key === hotel)?.avg || 3500) * Math.max(1, state.days - 1) + state.days * 800 + 1200;

  return (
    <PageTransition>
      <Header title="Preferences" subtitle="Customize your trip" navigate={navigate} />
      <div className="max-w-4xl mx-auto px-8 lg:px-16 pb-32 pt-4">
        {/* Hotel */}
        <motion.div custom={0} variants={fadeUp} initial="initial" animate="animate">
          <div className="flex items-center gap-2 mb-4"><Hotel size={16} className="text-yatra-coral" />
            <p className="text-xs font-medium tracking-[0.2em] uppercase text-white/35">Accommodation</p></div>
          <div className="grid md:grid-cols-3 gap-3 mb-10">
            {HOTELS.map((o) => (
              <button key={o.key} onClick={() => setHotel(o.key)}
                className={`glass-card p-5 lg:p-6 rounded-2xl text-left ${hotel === o.key ? "!ring-1 !ring-yatra-coral/40 !bg-white/[0.06]" : "opacity-50"}`}>
                <span className="text-3xl mb-3 block">{o.icon}</span>
                <p className="font-display text-lg font-semibold mb-1">{o.label}</p>
                <p className="text-xs text-white/30 mb-2">{o.desc}</p>
                <p className="text-xs text-white/20">{o.price}</p>
              </button>
            ))}
          </div>
        </motion.div>

        {/* Transport */}
        <motion.div custom={1} variants={fadeUp} initial="initial" animate="animate">
          <div className="flex items-center gap-2 mb-4"><Train size={16} className="text-yatra-teal" />
            <p className="text-xs font-medium tracking-[0.2em] uppercase text-white/35">Transport from Kolkata</p></div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-10">
            {TRANSPORT.map((o) => {
              const I = o.icon;
              return (
                <button key={o.key} onClick={() => setTransport(o.key)}
                  className={`glass-card p-4 lg:p-5 rounded-2xl flex items-center gap-3 ${transport === o.key ? "!ring-1 !bg-white/[0.06]" : "opacity-50"}`}
                  style={{ ringColor: transport === o.key ? o.color + "50" : undefined }}>
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: o.color + "18" }}>
                    <I size={18} style={{ color: o.color }} /></div>
                  <div><p className="text-sm font-semibold">{o.label}</p><p className="text-[10px] text-white/25">{o.desc}</p></div>
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Pace */}
        <motion.div custom={2} variants={fadeUp} initial="initial" animate="animate">
          <div className="flex items-center gap-2 mb-4"><Sparkles size={16} className="text-amber-400" />
            <p className="text-xs font-medium tracking-[0.2em] uppercase text-white/35">Trip Pace</p></div>
          <div className="flex gap-3 mb-10">
            {PACE.map((o) => (
              <button key={o.key} onClick={() => setPace(o.key)}
                className={`flex-1 glass-card p-5 rounded-2xl flex flex-col items-center gap-2 ${pace === o.key ? "!ring-1 !ring-amber-500/30 !bg-white/[0.06]" : "opacity-40"}`}>
                <span className="text-2xl">{o.icon}</span><p className="text-sm font-semibold">{o.label}</p>
              </button>
            ))}
          </div>
        </motion.div>

        {/* Estimate */}
        <motion.div custom={3} variants={fadeUp} initial="initial" animate="animate"
          className="glass-strong rounded-2xl p-6 flex items-center gap-5 glow-coral">
          <div className="flex-1">
            <p className="text-xs text-white/35 mb-1">Rough estimate</p>
            <p className="font-display text-3xl font-bold text-gradient">{formatCurrency(rough)}</p>
          </div>
          <div className="text-right text-xs text-white/25">
            <p>{state.days} days · {state.region?.name}</p>
            <p>{state.selectedPlaces.length} places</p>
          </div>
        </motion.div>
      </div>
      <BottomButton label="Generate My Trip" onClick={handleContinue} icon="✨" />
    </PageTransition>
  );
}
