import React, { createContext, useContext, useReducer, Component } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";

import LandingPage from "./pages/LandingPage";
import DestinationPage from "./pages/DestinationPage";
import PlaceSelectorPage from "./pages/PlaceSelectorPage";
import DurationPage from "./pages/DurationPage";
import PreferencesPage from "./pages/PreferencesPage";
import GeneratingPage from "./pages/GeneratingPage";
import ItineraryPage from "./pages/ItineraryPage";
import CostPage from "./pages/CostPage";

const initialState = {
  region: null, selectedPlaces: [], days: 4,
  preferences: { hotel_category: "mid_range" },
  itinerary: null, regions: [], places: [],
};

function tripReducer(state, action) {
  switch (action.type) {
    case "SET_REGIONS": return { ...state, regions: action.payload };
    case "SET_REGION": return { ...state, region: action.payload, selectedPlaces: [] };
    case "SET_PLACES": return { ...state, places: action.payload };
    case "TOGGLE_PLACE": {
      const id = action.payload;
      const exists = state.selectedPlaces.includes(id);
      return { ...state, selectedPlaces: exists ? state.selectedPlaces.filter((p) => p !== id) : [...state.selectedPlaces, id] };
    }
    case "SELECT_ALL_PLACES": return { ...state, selectedPlaces: action.payload };
    case "SET_DAYS": return { ...state, days: action.payload };
    case "SET_PREFERENCES": return { ...state, preferences: { ...state.preferences, ...action.payload } };
    case "SET_ITINERARY": return { ...state, itinerary: action.payload };
    case "RESET": return { ...initialState };
    default: return state;
  }
}

const TripContext = createContext();
export const useTrip = () => useContext(TripContext);

function TripProvider({ children }) {
  const [state, dispatch] = useReducer(tripReducer, initialState);
  return <TripContext.Provider value={{ state, dispatch }}>{children}</TripContext.Provider>;
}

class ErrorBoundary extends Component {
  constructor(props) { super(props); this.state = { hasError: false }; }
  static getDerivedStateFromError() { return { hasError: true }; }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center px-8 text-center">
          <div className="text-6xl mb-6">🏔️</div>
          <h2 className="font-display text-2xl font-bold mb-3">Trail got rocky</h2>
          <p className="text-white/40 mb-8 max-w-sm">Something unexpected happened. Let's head back to camp.</p>
          <button onClick={() => { this.setState({ hasError: false }); window.location.href = "/"; }}
            className="px-8 py-3.5 bg-yatra-coral rounded-2xl font-semibold hover:bg-yatra-coral/90 transition-colors">
            Back to Home
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/destination" element={<DestinationPage />} />
        <Route path="/places" element={<PlaceSelectorPage />} />
        <Route path="/duration" element={<DurationPage />} />
        <Route path="/preferences" element={<PreferencesPage />} />
        <Route path="/generating" element={<GeneratingPage />} />
        <Route path="/itinerary" element={<ItineraryPage />} />
        <Route path="/cost" element={<CostPage />} />
      </Routes>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <TripProvider>
        <ErrorBoundary>
          <AppContent />
        </ErrorBoundary>
      </TripProvider>
    </BrowserRouter>
  );
}

function AppContent() {
  const location = useLocation();
  const isLanding = location.pathname === "/";

  return (
    <>
      {isLanding ? (
        <div className="app-bg">
          {Array.from({ length: 13 }).map((_, i) => (
            <span key={i}></span>
          ))}
        </div>
      ) : (
        <div className="app-bg-inner"></div>
      )}

      <div className="app-container noise">
        <AnimatedRoutes />
      </div>
    </>
  );
}