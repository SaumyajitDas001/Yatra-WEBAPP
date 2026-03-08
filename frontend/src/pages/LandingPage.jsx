import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { MapPin, Compass, Sparkles, ArrowRight, Mountain } from "lucide-react";
import { useTrip } from "../App";
import { fetchRegions } from "../utils/api";
import { PageTransition } from "../components/shared/Shared";

const stagger = { animate: { transition: { staggerChildren: 0.08 } } };
const fadeUp = { initial: { opacity: 0, y: 35 }, animate: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] } } };

const defaultRegions = [
  { id: "1", name: "Darjeeling", description: "Queen of the Hills — tea gardens, Kanchenjunga views & colonial charm", image_url: "https://picsum.photos/seed/darjeeling/800/600" },
  { id: "2", name: "Sikkim", description: "Monasteries, glacial lakes & breathtaking mountain passes", image_url: "https://picsum.photos/seed/sikkim/800/600" },
  { id: "3", name: "Kalimpong", description: "Flower nurseries, Tibetan monasteries & panoramic valley views", image_url: "https://picsum.photos/seed/kalimpong/800/600" },
  { id: "4", name: "Dooars", description: "Lush forests, rhino sanctuaries & endless tea gardens", image_url: "https://picsum.photos/seed/dooars/800/600" },
  { id: "5", name: "North Bengal", description: "Hidden hamlets, pine forests & villages above the clouds", image_url: "https://picsum.photos/seed/northbengal/800/600" },
];

export default function LandingPage() {
  const navigate = useNavigate();
  const { state, dispatch } = useTrip();

  useEffect(() => {
    fetchRegions().then((d) => dispatch({ type: "SET_REGIONS", payload: d })).catch(() => {});
  }, [dispatch]);

  const regions = state.regions.length ? state.regions : defaultRegions;

  return (
    <PageTransition>
      <div className="min-h-screen pb-20">
        {/* Navbar */}
        <motion.nav initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}
          className="flex items-center justify-between px-8 lg:px-20 py-6">
          <div className="flex items-center gap-2.5">
            <Mountain size={22} className="text-yatra-coral" />
            <span className="font-display text-xl font-semibold tracking-tight">Yatra</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-1.5 glass rounded-full px-4 py-2">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs text-white/50">Starting from <strong className="text-white/80">Kolkata</strong></span>
            </div>
          </div>
        </motion.nav>

        {/* Hero */}
        <motion.div variants={stagger} initial="initial" animate="animate" className="px-8 lg:px-20 pt-8 lg:pt-16">
          <div className="lg:flex lg:items-start lg:gap-20 xl:gap-28">
            {/* Left - Hero text */}
            <div className="lg:max-w-2xl lg:flex-shrink-0">
              <motion.p variants={fadeUp}
                className="text-xs lg:text-sm font-medium tracking-[0.3em] uppercase text-white/30 mb-4 lg:mb-6">
                Travel Itinerary Builder
              </motion.p>

              <motion.h1 variants={fadeUp}
                className="font-display text-5xl md:text-7xl lg:text-8xl xl:text-[6.5rem] leading-[0.95] font-bold mb-6 lg:mb-8">
                <span className="text-gradient">Explore</span>
                <br />
                <span className="text-white/90">the Eastern</span>
                <br />
                <span className="italic font-medium text-white/60">Himalayas</span>
              </motion.h1>

              <motion.p variants={fadeUp}
                className="text-white/40 text-base lg:text-lg leading-relaxed mb-10 lg:mb-14 max-w-lg">
                Intelligent scenic routing through Darjeeling, Sikkim & beyond. Not the shortest path — the most beautiful one.
              </motion.p>

              <motion.button variants={fadeUp} onClick={() => navigate("/destination")}
                className="group glass-card rounded-2xl lg:rounded-3xl p-6 lg:p-8 flex items-center gap-5 w-full lg:max-w-md mb-6">
                <div className="w-16 h-16 lg:w-20 lg:h-20 rounded-2xl bg-yatra-coral/10 flex items-center justify-center
                  group-hover:bg-yatra-coral/20 transition-all duration-500">
                  <Sparkles size={28} className="text-yatra-coral" />
                </div>
                <div className="text-left flex-1">
                  <p className="font-display text-xl lg:text-2xl font-semibold mb-1">Plan New Trip</p>
                  <p className="text-sm text-white/35">AI-powered scenic mountain journey</p>
                </div>
                <ArrowRight size={22} className="text-white/20 group-hover:text-white/60 group-hover:translate-x-1 transition-all" />
              </motion.button>

              {/* Stats */}
              <motion.div variants={fadeUp} className="flex gap-8 lg:gap-12 mt-8 lg:mt-12">
                {[{ n: "5", l: "Regions" }, { n: "37+", l: "Places" }, { n: "∞", l: "Scenic Routes" }].map((s) => (
                  <div key={s.l}>
                    <p className="font-display text-2xl lg:text-3xl font-bold text-gradient">{s.n}</p>
                    <p className="text-xs text-white/25 mt-1">{s.l}</p>
                  </div>
                ))}
              </motion.div>
            </div>

            {/* Right - Destination cards */}
            <div className="mt-14 lg:mt-0 lg:flex-1">
              <motion.p variants={fadeUp}
                className="text-xs font-medium tracking-[0.2em] uppercase text-white/25 mb-5 lg:mb-6">
                Choose Destination
              </motion.p>

              <motion.div variants={stagger} className="grid grid-cols-2 xl:grid-cols-3 gap-4 lg:gap-5">
                {regions.map((region, i) => (
                  <motion.button key={region.id || i} variants={fadeUp}
                    onClick={() => { dispatch({ type: "SET_REGION", payload: region }); navigate("/places"); }}
                    className="group relative rounded-2xl lg:rounded-3xl overflow-hidden aspect-[3/4] text-left">
                    <div className="absolute inset-0 bg-cover bg-center transition-transform duration-[800ms] group-hover:scale-110"
                      style={{ backgroundImage: `url(${region.image_url})` }} />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/10 group-hover:from-black/95 transition-all duration-500" />
                    <div className="absolute inset-0 border border-white/5 rounded-2xl lg:rounded-3xl group-hover:border-white/15 transition-colors" />
                    <div className="absolute bottom-0 left-0 right-0 p-5 lg:p-6">
                      <div className="flex items-center gap-2 mb-2">
                        <MapPin size={14} className="text-yatra-coral" />
                        <span className="font-display text-lg lg:text-xl font-semibold">{region.name}</span>
                      </div>
                      <p className="text-xs lg:text-sm text-white/45 line-clamp-2 leading-relaxed">{region.description}</p>
                      <div className="mt-3 flex items-center gap-1.5 text-xs text-yatra-coral/70 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <span>Explore</span><ArrowRight size={12} />
                      </div>
                    </div>
                  </motion.button>
                ))}
              </motion.div>
            </div>
          </div>
        </motion.div>
      </div>
    </PageTransition>
  );
}
