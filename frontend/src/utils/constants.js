export const CATEGORY_ICONS = {
  viewpoint: "🌅",
  monastery: "🛕",
  lake: "💧",
  trek: "🥾",
  cafe: "☕",
  market: "🛍️",
  tourist_spot: "📍",
  hotel: "🏨",
  restaurant: "🍽️",
};

export const CATEGORY_LABELS = {
  viewpoint: "Viewpoint",
  monastery: "Monastery",
  lake: "Lake",
  trek: "Trek",
  cafe: "Café",
  market: "Market",
  tourist_spot: "Attraction",
  hotel: "Hotel",
  restaurant: "Restaurant",
};

export const DAY_COLORS = [
  "#e94560",
  "#16a085",
  "#f39c12",
  "#8e44ad",
  "#27ae60",
  "#2980b9",
  "#e67e22",
];

export const TRANSPORT_ICONS = {
  flight: "✈️",
  train: "🚂",
  bus: "🚌",
  shared_cab: "🚕",
};

export function formatDuration(minutes) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}min`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}min`;
}

export function formatCurrency(amount) {
  return `₹${amount.toLocaleString("en-IN")}`;
}

export function ratingStars(rating) {
  return "★".repeat(Math.floor(rating)) + (rating % 1 >= 0.5 ? "½" : "");
}
