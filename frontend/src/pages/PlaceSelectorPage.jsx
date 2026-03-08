import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Check, Star, Clock, Gem } from "lucide-react";
import { useTrip } from "../App";
import { fetchPlaces } from "../utils/api";
import { PageTransition, Header, BottomButton, Loader } from "../components/shared/Shared";
import { CATEGORY_ICONS, formatDuration } from "../utils/constants";

const item = { initial: { opacity: 0, x: 20 }, animate: (i) => ({ opacity: 1, x: 0, transition: { delay: i * 0.035, duration: 0.4, ease: [0.16, 1, 0.3, 1] } }) };

export default function PlaceSelectorPage() {
  const navigate = useNavigate();
  const { state, dispatch } = useTrip();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!state.region) { navigate("/destination"); return; }
    fetchPlaces(state.region.name).then((d) => {
      dispatch({ type: "SET_PLACES", payload: d });
      dispatch({ type: "SELECT_ALL_PLACES", payload: d.map((p) => p.id) });
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [state.region, dispatch, navigate]);

  const toggle = (id) => dispatch({ type: "TOGGLE_PLACE", payload: id });
  const isSelected = (id) => state.selectedPlaces.includes(id);

  return (
    <PageTransition>
      <Header title="Choose spots" subtitle={state.region?.name} navigate={navigate}
        right={
          <button onClick={() => {
            state.selectedPlaces.length === state.places.length
              ? dispatch({ type: "SELECT_ALL_PLACES", payload: [] })
              : dispatch({ type: "SELECT_ALL_PLACES", payload: state.places.map((p) => p.id) });
          }} className="text-xs text-yatra-coral font-medium px-4 py-2 rounded-full glass-strong hover:bg-white/10 transition-colors">
            {state.selectedPlaces.length === state.places.length ? "Deselect all" : "Select all"}
          </button>
        } />

      <div className="max-w-5xl mx-auto px-8 lg:px-16 pb-32 pt-4">
        {loading ? <Loader text="Loading places..." /> : (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-2.5 mb-6">
              <div className="w-6 h-6 rounded-full bg-yatra-coral flex items-center justify-center"><Check size={13} className="text-white" /></div>
              <span className="text-base font-medium">{state.region?.name}</span>
              <span className="text-sm text-white/30 ml-2">{state.selectedPlaces.length} of {state.places.length} selected</span>
            </motion.div>

            <div className="grid md:grid-cols-2 gap-3">
              {state.places.map((place, i) => (
                <motion.button key={place.id} custom={i} variants={item} initial="initial" animate="animate"
                  onClick={() => toggle(place.id)}
                  className={`w-full flex items-center gap-4 p-4 lg:p-5 rounded-2xl transition-all duration-300 text-left
                    ${isSelected(place.id) ? "glass-card ring-1 ring-white/10" : "bg-white/[0.015] opacity-40 hover:opacity-60"}`}>
                  <span className="text-sm text-white/25 w-6 text-right flex-shrink-0 font-display">{i + 1}</span>
                  <div className="w-16 h-16 lg:w-20 lg:h-20 rounded-xl bg-cover bg-center flex-shrink-0"
                    style={{ backgroundImage: `url(${place.image_url})` }} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-base font-semibold truncate">{place.name}</span>
                      {place.is_hidden_gem && <Gem size={13} className="text-amber-400 flex-shrink-0" />}
                    </div>
                    <p className="text-xs text-white/30 line-clamp-1 mt-1">{place.description}</p>
                    <div className="flex items-center gap-3 mt-2">
                      <span className="text-[11px] text-white/20">{CATEGORY_ICONS[place.category]} {place.category.replace("_", " ")}</span>
                      <span className="text-[11px] text-white/20 flex items-center gap-1"><Star size={10} className="text-amber-400" />{place.rating}</span>
                      <span className="text-[11px] text-white/20 flex items-center gap-1"><Clock size={10} />{formatDuration(place.avg_visit_minutes)}</span>
                    </div>
                  </div>
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 transition-all
                    ${isSelected(place.id) ? "bg-yatra-coral" : "border border-white/15"}`}>
                    {isSelected(place.id) && <Check size={15} className="text-white" />}
                  </div>
                </motion.button>
              ))}
            </div>
          </>
        )}
      </div>

      <BottomButton label="Choose Duration" onClick={() => navigate("/duration")} disabled={state.selectedPlaces.length === 0}
        count={state.selectedPlaces.length} icon="📍" />
    </PageTransition>
  );
}
