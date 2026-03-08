import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { MapPin, ArrowRight } from "lucide-react";
import { useTrip } from "../App";
import { fetchRegions } from "../utils/api";
import { PageTransition, Header } from "../components/shared/Shared";

const defaultRegions = [
  { id: "1", name: "Darjeeling", description: "Queen of the Hills — tea gardens & Kanchenjunga", image_url: "https://picsum.photos/seed/darjeeling/800/600" },
  { id: "2", name: "Sikkim", description: "Monasteries, alpine lakes & mountain passes", image_url: "https://picsum.photos/seed/sikkim/800/600" },
  { id: "3", name: "Kalimpong", description: "Flower nurseries & panoramic views", image_url: "https://picsum.photos/seed/kalimpong/800/600" },
  { id: "4", name: "Dooars", description: "Lush forests & incredible wildlife", image_url: "https://picsum.photos/seed/dooars/800/600" },
  { id: "5", name: "North Bengal", description: "Hidden hamlets above the clouds", image_url: "https://picsum.photos/seed/northbengal/800/600" },
];

const fadeUp = { initial: { opacity: 0, y: 20 }, animate: (i) => ({ opacity: 1, y: 0, transition: { delay: i * 0.06, duration: 0.5, ease: [0.16, 1, 0.3, 1] } }) };

export default function DestinationPage() {
  const navigate = useNavigate();
  const { state, dispatch } = useTrip();

  useEffect(() => {
    if (!state.regions.length) fetchRegions().then((d) => dispatch({ type: "SET_REGIONS", payload: d })).catch(() => {});
  }, [state.regions.length, dispatch]);

  return (
    <PageTransition>
      <Header navigate={navigate} />
      <div className="max-w-5xl mx-auto px-8 lg:px-16 pb-16">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          <h1 className="font-display text-4xl md:text-6xl font-bold mb-2 mt-4">
            Where are we<br /><span className="italic font-medium text-white/60">going?</span>
          </h1>
          <p className="text-base text-white/35 mb-10">Choose your destination from Kolkata</p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-4">
          {(state.regions.length ? state.regions : defaultRegions).map((region, i) => (
            <motion.button key={region.id || i} custom={i} variants={fadeUp} initial="initial" animate="animate"
              onClick={() => { dispatch({ type: "SET_REGION", payload: region }); navigate("/places"); }}
              className={`group w-full rounded-2xl overflow-hidden flex items-center gap-5 p-4 lg:p-5 glass-card
                ${state.region?.id === region.id ? "ring-2 ring-yatra-coral/50" : ""}`}>
              <div className="w-20 h-20 lg:w-24 lg:h-24 rounded-2xl bg-cover bg-center flex-shrink-0 transition-transform duration-500 group-hover:scale-105"
                style={{ backgroundImage: `url(${region.image_url})` }} />
              <div className="text-left flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1.5">
                  <MapPin size={15} className="text-yatra-coral flex-shrink-0" />
                  <span className="font-display text-xl lg:text-2xl font-semibold">{region.name}</span>
                </div>
                <p className="text-sm text-white/35 line-clamp-2 leading-relaxed">{region.description}</p>
              </div>
              <ArrowRight size={18} className="text-white/15 group-hover:text-white/50 transition-colors flex-shrink-0" />
            </motion.button>
          ))}
        </div>
      </div>
    </PageTransition>
  );
}
