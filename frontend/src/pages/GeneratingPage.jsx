import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useTrip } from "../App";
import { generateItinerary } from "../utils/api";
import { PageTransition } from "../components/shared/Shared";

const STEPS = [
  { text: "Analyzing destinations", icon: "🗺️" }, { text: "Clustering nearby places", icon: "📍" },
  { text: "Building exploration paths", icon: "🧭" }, { text: "Optimizing scenic routes", icon: "🏔️" },
  { text: "Matching hotels & restaurants", icon: "🏨" }, { text: "Calculating costs", icon: "💰" },
  { text: "Finalizing your trip", icon: "✨" },
];

export default function GeneratingPage() {
  const navigate = useNavigate();
  const { state, dispatch } = useTrip();
  const [step, setStep] = useState(0);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!state.region) { navigate("/"); return; }
    const iv = setInterval(() => setStep((p) => Math.min(p + 1, STEPS.length - 1)), 600);
    generateItinerary(state.region.name, state.days, state.selectedPlaces, state.preferences)
      .then((d) => { dispatch({ type: "SET_ITINERARY", payload: d }); setTimeout(() => navigate("/itinerary", { replace: true }), 800); })
      .catch(() => { setError("Failed to generate itinerary."); clearInterval(iv); });
    return () => clearInterval(iv);
  }, []);

  return (
    <PageTransition>
      <div className="min-h-screen flex flex-col items-center justify-center px-8">
        <motion.div animate={{ scale: [1, 1.12, 1], rotate: [0, 180, 360] }} transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          className="w-28 h-28 rounded-full mb-12 relative">
          <div className="absolute inset-0 rounded-full bg-yatra-coral/15 blur-xl" />
          <div className="absolute inset-3 rounded-full bg-yatra-coral/25 blur-md" />
          <div className="absolute inset-5 rounded-full bg-gradient-to-br from-yatra-coral to-amber-500 flex items-center justify-center">
            <motion.span key={step} initial={{ scale: 0 }} animate={{ scale: 1 }} className="text-3xl">{STEPS[step]?.icon}</motion.span>
          </div>
        </motion.div>

        <h2 className="font-display text-3xl font-bold text-center mb-2">Building your trip</h2>
        <p className="text-base text-white/35 text-center mb-12">{state.region?.name} · {state.days} days</p>

        <div className="w-full max-w-sm space-y-3.5">
          {STEPS.map((s, i) => (
            <motion.div key={i} initial={{ opacity: 0, x: -15 }} animate={{ opacity: i <= step ? 1 : 0.15, x: 0 }}
              transition={{ delay: i * 0.08, duration: 0.3 }} className="flex items-center gap-4">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm transition-colors
                ${i < step ? "bg-yatra-coral/15 text-yatra-coral" : i === step ? "bg-yatra-coral text-white" : "bg-white/5 text-white/15"}`}>
                {i < step ? "✓" : s.icon}
              </div>
              <span className={`text-sm ${i <= step ? "text-white/70" : "text-white/15"}`}>{s.text}</span>
              {i === step && <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1.2, repeat: Infinity }}
                className="w-2 h-2 rounded-full bg-yatra-coral ml-auto" />}
            </motion.div>
          ))}
        </div>

        {error && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-10 glass-strong rounded-2xl p-5 text-center">
            <p className="text-sm text-red-400 mb-4">{error}</p>
            <button onClick={() => navigate(-1)} className="px-6 py-2.5 bg-yatra-coral rounded-xl text-sm font-medium">Go Back</button>
          </motion.div>
        )}
      </div>
    </PageTransition>
  );
}
