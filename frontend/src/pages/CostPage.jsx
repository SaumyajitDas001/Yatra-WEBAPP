import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Plane, Train, Bus, Car, Hotel, UtensilsCrossed, Ticket } from "lucide-react";
import { useTrip } from "../App";
import { fetchCostSummary } from "../utils/api";
import { PageTransition, Header, BottomButton, Loader } from "../components/shared/Shared";
import { formatCurrency } from "../utils/constants";

const fadeUp = { initial: { opacity: 0, y: 20 }, animate: (i) => ({ opacity: 1, y: 0, transition: { delay: i * 0.07, duration: 0.5 } }) };
const ICONS = { flight: Plane, train: Train, bus: Bus, shared_cab: Car };

export default function CostPage() {
  const navigate = useNavigate();
  const { state } = useTrip();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selTransport, setSelTransport] = useState(null);

  useEffect(() => {
    if (!state.itinerary) { navigate("/"); return; }
    fetchCostSummary(state.itinerary.destination, state.days, state.preferences.hotel_category || "mid_range")
      .then((d) => { setData(d); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  if (loading) return <PageTransition><Header title="Cost Breakdown" navigate={navigate} /><Loader text="Calculating..." /></PageTransition>;
  if (!data) return null;

  const { breakdown: b, total_estimated_cost_inr: total, per_day_cost_inr: perDay } = data;

  return (
    <PageTransition>
      <Header title="Cost Breakdown" subtitle={`${data.destination} · ${data.days} days`} navigate={navigate} />
      <div className="max-w-4xl mx-auto px-8 lg:px-16 pb-32 pt-4">
        <motion.div custom={0} variants={fadeUp} initial="initial" animate="animate"
          className="glass-strong rounded-3xl p-8 lg:p-10 text-center mb-8 glow-coral">
          <p className="text-sm text-white/35 mb-2">Estimated Total</p>
          <p className="font-display text-5xl lg:text-6xl font-bold text-gradient">{formatCurrency(total)}</p>
          <p className="text-base text-white/40 mt-2">{formatCurrency(perDay)} per day</p>
        </motion.div>

        <motion.div custom={1} variants={fadeUp} initial="initial" animate="animate">
          <p className="text-xs font-medium tracking-[0.2em] uppercase text-white/25 mb-4">🚂 Transport from Kolkata</p>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
            {b.transport.options?.map((o, i) => {
              const I = ICONS[o.mode] || Train;
              return (
                <button key={i} onClick={() => setSelTransport(i)}
                  className={`glass-card p-4 lg:p-5 rounded-2xl text-left ${selTransport === i ? "!ring-1 !ring-yatra-coral/40" : ""}`}>
                  <I size={18} className="text-yatra-coral mb-2" />
                  <p className="font-display text-xl font-bold">{formatCurrency(o.cost_inr)}</p>
                  <p className="text-xs text-white/30 capitalize mt-1">{o.mode.replace("_", " ")} · {o.duration_hours}h</p>
                </button>
              );
            })}
          </div>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-3">
          {[
            { icon: <Hotel size={18} />, label: "Accommodation", detail: `${b.accommodation.nights} nights`, per: `${formatCurrency(b.accommodation.per_night)}/night`, total: b.accommodation.total },
            { icon: <UtensilsCrossed size={18} />, label: "Food & Dining", detail: `${data.days} days`, per: `${formatCurrency(b.food.per_day)}/day`, total: b.food.total },
            { icon: <Car size={18} />, label: "Local Transport", detail: "Cabs & autos", per: `${formatCurrency(b.local_transport.per_day)}/day`, total: b.local_transport.total },
            { icon: <Ticket size={18} />, label: "Sightseeing", detail: "Fees & permits", per: `${formatCurrency(b.sightseeing.per_day)}/day`, total: b.sightseeing.total },
          ].map((item, i) => (
            <motion.div key={item.label} custom={i + 2} variants={fadeUp} initial="initial" animate="animate"
              className="glass-card rounded-2xl p-5 lg:p-6 flex items-center gap-5 !transform-none">
              <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center text-yatra-coral flex-shrink-0">{item.icon}</div>
              <div className="flex-1"><p className="text-base font-medium">{item.label}</p>
                <p className="text-xs text-white/30">{item.detail} · {item.per}</p></div>
              <p className="font-display text-lg font-bold">{formatCurrency(item.total)}</p>
            </motion.div>
          ))}
        </div>

        <motion.p custom={7} variants={fadeUp} initial="initial" animate="animate"
          className="text-xs text-white/15 text-center mt-8 leading-relaxed">
          * Estimates based on average prices. Actual costs vary by season & choices.
        </motion.p>
      </div>
      <BottomButton label="Back to Itinerary" onClick={() => navigate("/itinerary")} icon="🗺️" />
    </PageTransition>
  );
}
