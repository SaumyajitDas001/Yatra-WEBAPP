import axios from "axios";

const API_BASE = "/api";

const api = axios.create({
  baseURL: API_BASE,
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

export const fetchRegions = () => api.get("/regions").then((r) => r.data);

export const fetchPlaces = (region) =>
  api.get("/places", { params: { region } }).then((r) => r.data);

export const fetchHotels = (region) =>
  api.get("/hotels", { params: { region } }).then((r) => r.data);

export const fetchRestaurants = (region) =>
  api.get("/restaurants", { params: { region } }).then((r) => r.data);

export const fetchTravelCost = (to) =>
  api.get("/travel-cost", { params: { to_region: to } }).then((r) => r.data);

export const fetchCostSummary = (to, days, hotelCategory) =>
  api
    .get("/travel-cost/summary", { params: { to_region: to, days, hotel_category: hotelCategory } })
    .then((r) => r.data);

export const generateItinerary = (destination, days, selectedPlaces, preferences) =>
  api
    .post("/itinerary/generate", {
      destination,
      days,
      selected_places: selectedPlaces?.length ? selectedPlaces : null,
      preferences,
    })
    .then((r) => r.data);

export default api;
