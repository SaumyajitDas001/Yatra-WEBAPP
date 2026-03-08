import { useRef, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Calendar } from "lucide-react";
import { useTrip } from "../App";
import { PageTransition, Header, BottomButton } from "../components/shared/Shared";

const DAYS = [2, 3, 4, 5, 6, 7, 8, 9, 10];
const ITEM_H = 80;

export default function DurationPage() {
  const navigate = useNavigate();
  const { state, dispatch } = useTrip();
  const scrollRef = useRef(null);
  const [active, setActive] = useState(Math.max(0, DAYS.indexOf(state.days)));

  useEffect(() => {
    if (!state.region) { navigate("/destination"); return; }
    if (scrollRef.current) scrollRef.current.scrollTop = active * ITEM_H;
  }, []);

  const handleScroll = () => {
    if (!scrollRef.current) return;
    const idx = Math.round(scrollRef.current.scrollTop / ITEM_H);
    const c = Math.max(0, Math.min(idx, DAYS.length - 1));
    if (c !== active) { setActive(c); dispatch({ type: "SET_DAYS", payload: DAYS[c] }); }
  };

  const pick = (idx) => {
    setActive(idx); dispatch({ type: "SET_DAYS", payload: DAYS[idx] });
    scrollRef.current?.scrollTo({ top: idx * ITEM_H, behavior: "smooth" });
  };

  return (
    <PageTransition>
      <Header navigate={navigate} />
      <div className="max-w-lg mx-auto px-8 flex flex-col items-center">
        <motion.h1 initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
          className="font-display text-4xl md:text-5xl font-bold text-center mb-14 mt-4">
          How long are<br /><span className="italic font-medium text-white/60">you staying?</span>
        </motion.h1>

        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.25, duration: 0.5 }}
          className="relative w-full glass rounded-3xl p-6 mb-8">
          <div className="absolute left-6 right-6 top-1/2 -translate-y-1/2 h-[80px] border-t border-b border-white/8 pointer-events-none z-10 rounded-xl" />
          <div className="absolute inset-x-6 top-6 h-20 bg-gradient-to-b from-[rgba(8,11,20,0.9)] to-transparent pointer-events-none z-20 rounded-t-2xl" />
          <div className="absolute inset-x-6 bottom-6 h-20 bg-gradient-to-t from-[rgba(8,11,20,0.9)] to-transparent pointer-events-none z-20 rounded-b-2xl" />

          <div ref={scrollRef} onScroll={handleScroll} className="picker-wheel h-[400px] overflow-y-auto"
            style={{ paddingTop: "160px", paddingBottom: "160px" }}>
            {DAYS.map((day, idx) => {
              const dist = Math.abs(idx - active);
              return (
                <button key={day} onClick={() => pick(idx)} className="picker-item w-full flex items-center justify-center"
                  style={{ height: `${ITEM_H}px`, transform: `scale(${dist === 0 ? 1 : dist === 1 ? 0.7 : 0.45})`,
                    opacity: dist === 0 ? 1 : dist === 1 ? 0.35 : 0.1, transition: "all 0.3s cubic-bezier(0.16,1,0.3,1)" }}>
                  <span className="font-display text-7xl font-bold">{day}</span>
                  {dist === 0 && <span className="ml-4 text-lg text-white/40">days</span>}
                </button>
              );
            })}
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}
          className="glass-strong rounded-2xl px-6 py-4 flex items-center gap-4 w-full max-w-sm">
          <Calendar size={18} className="text-yatra-coral" />
          <div>
            <p className="text-base font-medium">{DAYS[active]} days, {DAYS[active] - 1} nights</p>
            <p className="text-xs text-white/35">{state.region?.name} · {state.selectedPlaces.length} places</p>
          </div>
        </motion.div>
      </div>
      <BottomButton label="Set Preferences" onClick={() => navigate("/preferences")} icon="⚙️" />
    </PageTransition>
  );
}
