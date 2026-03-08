# 🏔️ Yatra — Travel Itinerary Builder

A premium travel planning app for trips from **Kolkata** to destinations across **Darjeeling, Sikkim, Kalimpong, Dooars & North Bengal**.

Built with a mobile-first Android aesthetic — glassmorphism, fluid animations, interactive maps, and an intelligent exploration routing algorithm.

![Stack](https://img.shields.io/badge/React-18-61DAFB?logo=react) ![Stack](https://img.shields.io/badge/FastAPI-0.115-009688?logo=fastapi) ![Stack](https://img.shields.io/badge/SQLAlchemy-2.0-red) ![Stack](https://img.shields.io/badge/TailwindCSS-3.4-06B6D4?logo=tailwindcss) ![Stack](https://img.shields.io/badge/Leaflet-1.9-199900?logo=leaflet)

---

## Features

### Trip Planning
- **Destination Selection** — 5 regions with descriptions and cover images
- **Place Selector** — Checklist with thumbnails, ratings, hidden gem badges
- **Duration Picker** — Scroll-wheel number picker (iOS-style)
- **Preference Selector** — Hotel category, transport mode, trip pace
- **AI Itinerary Generator** — Day-wise scenic exploration plan

### Exploration Path Algorithm
Instead of shortest-path routing, the app generates **scenic exploration routes**:
- Geographic clustering (KMeans) groups nearby places into days
- Greedy nearest-neighbor with **scenic bias scoring**
- Hidden gem injection between major stops
- Time-of-day optimization (viewpoints at sunrise, markets midday)
- Auto hotel & restaurant matching by proximity

### Map & Visualization
- **Leaflet + OpenStreetMap** dark tile layer
- Day-colored route polylines
- Numbered markers per day
- Tab between Overview / Day 1 / Day 2... views
- Zoom-to-fit on day switch

### Cost Estimation
- Transport options from Kolkata (train, flight, bus, shared cab)
- Accommodation by category (budget / comfort / luxury)
- Food, local transport, and sightseeing breakdown
- Per-day cost calculation

### UI/UX
- Mobile-first (430px max-width, Android aesthetic)
- Glassmorphism cards with `backdrop-filter: blur(24px)`
- Framer Motion page transitions (slide + fade)
- Staggered card reveal animations
- Noise texture overlay for depth
- Dark theme with warm coral/cream accents
- Playfair Display + DM Sans typography
- Error boundary with friendly recovery

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite 5, TailwindCSS 3.4, Framer Motion 11 |
| Maps | Leaflet 1.9 + react-leaflet + CartoDB dark tiles |
| State | React Context + useReducer |
| Backend | FastAPI, Uvicorn, SQLAlchemy 2.0, Pydantic 2 |
| Database | SQLite (dev) — swap to PostgreSQL for production |
| Algorithms | Custom KMeans clustering + scenic path routing |

---

## Project Structure

```
yatra/
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── src/
│       ├── main.jsx                    # Entry point
│       ├── App.jsx                     # Router + Context + ErrorBoundary
│       ├── styles/globals.css          # Tailwind + glassmorphism + leaflet overrides
│       ├── utils/
│       │   ├── api.js                  # Axios API client
│       │   └── constants.js            # Icons, colors, formatters
│       ├── hooks/
│       │   └── useToast.js             # Toast notification hook
│       ├── components/shared/
│       │   ├── PageTransition.jsx      # Framer Motion page wrapper
│       │   ├── Header.jsx              # Sticky header with back button
│       │   ├── BottomButton.jsx        # Fixed bottom CTA button
│       │   ├── Loader.jsx              # Spinning loader
│       │   ├── EmptyState.jsx          # Friendly empty/error states
│       │   ├── Toast.jsx               # Toast notification
│       │   ├── CategoryBadge.jsx       # Place category badge
│       │   └── Rating.jsx              # Star rating display
│       └── pages/
│           ├── LandingPage.jsx         # Hero + destination cards
│           ├── DestinationPage.jsx     # "Where are we going?"
│           ├── PlaceSelectorPage.jsx   # Checklist with thumbnails
│           ├── DurationPage.jsx        # Scroll-wheel day picker
│           ├── PreferencesPage.jsx     # Hotel/transport/pace selector
│           ├── GeneratingPage.jsx      # Animated loading screen
│           ├── ItineraryPage.jsx       # Map + day timeline
│           └── CostPage.jsx            # Cost breakdown
│
├── backend/
│   ├── main.py                         # FastAPI app
│   ├── requirements.txt                # Python dependencies
│   ├── models/
│   │   └── database.py                 # SQLAlchemy ORM models
│   ├── schemas/
│   │   └── models.py                   # Pydantic schemas
│   ├── database/
│   │   └── seed.py                     # Tourism data seeder
│   ├── routers/
│   │   ├── regions.py                  # GET /api/regions
│   │   ├── places.py                   # GET /api/places
│   │   ├── hotels.py                   # GET /api/hotels
│   │   ├── restaurants.py              # GET /api/restaurants
│   │   ├── itinerary.py                # POST /api/itinerary/generate
│   │   ├── travel_cost.py              # GET /api/travel-cost
│   │   └── route.py                    # GET /api/route
│   ├── algorithms/
│   │   ├── exploration_path.py         # Scenic routing algorithm
│   │   └── clustering.py              # KMeans geographic clustering
│   └── services/
│       ├── itinerary_engine.py         # Day-wise plan generator
│       └── cost_estimator.py           # Pricing engine
│
└── docs/
    └── ARCHITECTURE.md                 # System design document
```

---

## Setup & Run

### Prerequisites
- **Node.js** 18+ and **npm**
- **Python** 3.10+
- **pip**

### 1. Backend

```bash
cd backend

# Create virtual environment (recommended)
python -m venv venv
source venv/bin/activate        # Linux/Mac
# venv\Scripts\activate         # Windows

# Install dependencies
pip install -r requirements.txt

# Run the server (auto-seeds database on first start)
uvicorn main:app --reload --port 8000
```

The API will be available at `http://localhost:8000`. Visit `http://localhost:8000/docs` for Swagger UI.

### 2. Frontend

```bash
cd frontend

# Install dependencies
npm install

# Run dev server
npm run dev
```

The app will be available at `http://localhost:3000`. It proxies `/api` requests to the backend automatically.

### 3. Open the App

Open `http://localhost:3000` in your browser. For the best experience, use Chrome DevTools mobile view (iPhone 14 Pro or Pixel 7).

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/regions` | List all 5 regions |
| GET | `/api/regions/{id}` | Get region by ID or name |
| GET | `/api/places?region=Darjeeling&category=viewpoint` | Filtered places |
| GET | `/api/places/categories/list` | All place categories |
| GET | `/api/hotels?region=Sikkim&category=luxury` | Filtered hotels |
| GET | `/api/restaurants?region=Kalimpong` | Filtered restaurants |
| GET | `/api/travel-cost?to_region=Darjeeling` | Transport options from Kolkata |
| GET | `/api/travel-cost/summary?to_region=Sikkim&days=4` | Full cost breakdown |
| POST | `/api/itinerary/generate` | Generate day-wise itinerary |
| GET | `/api/itinerary/{id}` | Retrieve saved itinerary |
| GET | `/api/itineraries` | List all saved itineraries |
| GET | `/api/route?place_ids=id1,id2` | Get exploration route |

### Generate Itinerary Request

```json
POST /api/itinerary/generate
{
  "destination": "Darjeeling",
  "days": 4,
  "selected_places": null,
  "preferences": {
    "hotel_category": "mid_range"
  }
}
```

---

## Database

**Seeded data includes:**
- **5 regions**: Darjeeling, Sikkim, Kalimpong, Dooars, North Bengal
- **37 places**: viewpoints, monasteries, lakes, treks, cafes, markets, tourist spots
- **12 hotels**: budget, mid-range, luxury across all regions
- **11 restaurants**: Tibetan, Nepali, Bengali, Continental cuisines
- **16 transport options**: train, flight, bus, shared cab from Kolkata

To use **PostgreSQL** instead of SQLite, set the environment variable:
```bash
export DATABASE_URL="postgresql://user:password@localhost:5432/yatra"
```

---

## Application Flow

```
Landing Page
    ↓
Select Destination (5 regions)
    ↓
Choose Places (checklist with thumbnails)
    ↓
Pick Duration (scroll wheel: 2–10 days)
    ↓
Set Preferences (hotel / transport / pace)
    ↓
Generating... (animated loading + API call)
    ↓
Itinerary View (map + day timeline)
    ↓
Cost Breakdown (transport + hotel + food + activities)
```

---

## Customization

### Adding new regions or places
Edit `backend/database/seed.py` and add entries to the appropriate lists. Delete `yatra.db` and restart the server to re-seed.

### Changing the map style
In `ItineraryPage.jsx`, swap the TileLayer URL:
- Dark: `https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png`
- Light: `https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png`
- Satellite: `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}`

### Using Mapbox instead of OpenStreetMap
Replace the TileLayer with:
```jsx
<TileLayer url={`https://api.mapbox.com/styles/v1/mapbox/dark-v11/tiles/{z}/{x}/{y}?access_token=YOUR_TOKEN`} />
```

---

## License

MIT
