# YATRA — Travel Itinerary Builder
## System Architecture Document

---

## 1. Overview

**Yatra** (Sanskrit: "journey") is a premium travel itinerary builder focused on
trips from Kolkata to destinations across North Bengal, Darjeeling, Sikkim, and
Kalimpong. The app has an Android-native aesthetic — material design elevated
with glassmorphism, fluid animations, and immersive map experiences.

---

## 2. Tech Stack

### Frontend
| Layer | Technology |
|-------|-----------|
| Framework | React 18 (Vite) |
| Styling | TailwindCSS 3.4 |
| Animation | Framer Motion 11 + React Spring |
| Maps | Leaflet + OpenStreetMap (free, no API key) |
| HTTP | Axios |
| State | React Context + useReducer |
| Icons | Lucide React |
| Fonts | DM Serif Display + Satoshi |

### Backend
| Layer | Technology |
|-------|-----------|
| Framework | FastAPI (Python 3.11) |
| ORM | SQLAlchemy 2.0 |
| Database | SQLite (dev) → PostgreSQL (prod) |
| Validation | Pydantic v2 |
| Algorithms | NumPy, scikit-learn (KMeans) |

---

## 3. Design Language

**Aesthetic**: Premium Android travel app — warm, organic, immersive.

- **Color Palette**:
  - Primary: `#1a1a2e` (deep navy)
  - Accent: `#e94560` (warm coral)
  - Surface: `#f8f0e3` (warm cream)
  - Glass: `rgba(255,255,255,0.12)`
  - Day colors: coral, teal, amber, violet, emerald

- **Typography**:
  - Display: DM Serif Display (headings)
  - Body: Satoshi (via CDN)

- **Motion**:
  - Page transitions: slide + fade (300ms)
  - Card reveals: stagger (50ms delay each)
  - Map routes: animated polyline drawing
  - Scroll-triggered reveals via Intersection Observer

- **Glass Effects**:
  - `backdrop-filter: blur(20px)`
  - Subtle borders with `rgba(255,255,255,0.18)`
  - Layered shadows for depth

---

## 4. Application Flow

```
Landing → Select Destination → Choose Places → Pick Duration
    → Generate Itinerary → View on Map → Cost Breakdown
```

### Pages
1. **Landing** — Hero + destination cards
2. **Trip Builder** — Step-by-step wizard
3. **Place Selector** — Scrollable checklist with images
4. **Duration Picker** — iOS-style scroll wheel
5. **Map Planner** — Full-screen map with route overlay
6. **Itinerary Viewer** — Day-by-day timeline
7. **Cost Breakdown** — Transport + hotel + food estimates

---

## 5. Database Schema

### Tables

#### `regions`
| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| name | VARCHAR(100) | Region name |
| description | TEXT | About the region |
| image_url | VARCHAR(500) | Cover image |
| latitude | FLOAT | Center lat |
| longitude | FLOAT | Center lng |

#### `places`
| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| region_id | UUID | FK → regions |
| name | VARCHAR(200) | Place name |
| category | ENUM | tourist_spot, hotel, restaurant, viewpoint, cafe, trek, monastery, lake, market |
| description | TEXT | About the place |
| image_url | VARCHAR(500) | Photo |
| latitude | FLOAT | Coordinates |
| longitude | FLOAT | Coordinates |
| rating | FLOAT | 1.0–5.0 |
| avg_visit_minutes | INT | Typical visit duration |
| recommended_day_part | ENUM | morning, afternoon, evening, anytime |
| altitude_meters | INT | Elevation |
| entry_fee_inr | INT | Cost |
| is_hidden_gem | BOOL | Off-beaten-path flag |

#### `hotels`
| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| region_id | UUID | FK → regions |
| name | VARCHAR(200) | Hotel name |
| category | ENUM | budget, mid_range, luxury |
| price_per_night_inr | INT | Cost |
| rating | FLOAT | 1.0–5.0 |
| latitude | FLOAT | Coordinates |
| longitude | FLOAT | Coordinates |
| amenities | JSON | List of amenities |
| image_url | VARCHAR(500) | Photo |

#### `restaurants`
| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| region_id | UUID | FK → regions |
| name | VARCHAR(200) | Restaurant name |
| cuisine | VARCHAR(100) | Cuisine type |
| avg_cost_inr | INT | Avg meal cost |
| rating | FLOAT | 1.0–5.0 |
| latitude | FLOAT | Coordinates |
| longitude | FLOAT | Coordinates |
| image_url | VARCHAR(500) | Photo |

#### `travel_costs`
| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| from_region | VARCHAR(100) | Origin |
| to_region | VARCHAR(100) | Destination |
| mode | ENUM | flight, train, bus, shared_cab |
| cost_inr | INT | Estimated cost |
| duration_hours | FLOAT | Travel time |
| frequency | VARCHAR(50) | Daily, 2x daily, etc. |

#### `itineraries`
| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| destination | VARCHAR(100) | Destination region |
| days | INT | Trip duration |
| preferences | JSON | User preferences |
| plan | JSON | Generated day-wise plan |
| total_cost_inr | INT | Estimated total |
| created_at | TIMESTAMP | Creation time |

---

## 6. API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/regions` | List all regions |
| GET | `/api/places?region={id}` | Places in a region |
| GET | `/api/hotels?region={id}` | Hotels in a region |
| GET | `/api/restaurants?region={id}` | Restaurants in a region |
| POST | `/api/itinerary/generate` | Generate itinerary |
| GET | `/api/itinerary/{id}` | Get saved itinerary |
| GET | `/api/travel-cost?from={}&to={}` | Cost estimates |
| GET | `/api/route?places={ids}` | Get exploration route |

---

## 7. Exploration Path Algorithm

Instead of shortest-path routing, we use an **Exploration Path Algorithm**:

1. **Geographic Clustering** — KMeans groups nearby places
2. **Day Assignment** — Each cluster → one day
3. **Intra-day Ordering** — Greedy nearest-neighbor with scenic bias
4. **Hidden Gem Injection** — Insert off-beaten spots between major stops
5. **Time-of-Day Optimization** — Viewpoints at sunrise/sunset, markets midday
6. **Rest Stops** — Auto-insert cafes/restaurants between long gaps

---

## 8. Folder Structure

```
yatra/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── landing/        # Hero, destination cards
│   │   │   ├── trip-builder/   # Wizard flow
│   │   │   ├── place-selector/ # Checklist UI
│   │   │   ├── duration-picker/# Scroll wheel
│   │   │   ├── map-planner/    # Map + routes
│   │   │   ├── itinerary-viewer/ # Day timeline
│   │   │   ├── cost-breakdown/ # Cost cards
│   │   │   ├── shared/         # Buttons, modals, nav
│   │   │   └── animations/     # Reusable motion presets
│   │   ├── pages/              # Route pages
│   │   ├── hooks/              # Custom hooks
│   │   ├── utils/              # Helpers
│   │   ├── data/               # Static/mock data
│   │   ├── styles/             # Global CSS
│   │   └── assets/             # Images, icons
│   ├── public/
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
│
├── backend/
│   ├── main.py                 # FastAPI app
│   ├── routers/
│   │   ├── regions.py
│   │   ├── places.py
│   │   ├── hotels.py
│   │   ├── restaurants.py
│   │   ├── itinerary.py
│   │   └── travel_cost.py
│   ├── services/
│   │   ├── itinerary_engine.py
│   │   └── cost_estimator.py
│   ├── models/
│   │   └── database.py
│   ├── algorithms/
│   │   ├── clustering.py
│   │   └── exploration_path.py
│   ├── database/
│   │   └── seed.py
│   ├── schemas/
│   │   └── models.py
│   └── requirements.txt
│
└── docs/
    └── ARCHITECTURE.md
```

---

## 9. Regions & Destinations

| Region | Key Attractions | Distance from Kolkata |
|--------|----------------|----------------------|
| Darjeeling | Tiger Hill, Batasia Loop, Peace Pagoda, Mall Road | ~600 km |
| Sikkim (Gangtok) | MG Marg, Rumtek, Tsomgo Lake, Nathula Pass | ~650 km |
| Kalimpong | Durpin Dara, Deolo Hill, Flower Market | ~580 km |
| Dooars | Jaldapara, Gorumara, Chapramari | ~550 km |
| North Bengal (Siliguri+) | Lava, Loleygaon, Rishop, Samsing | ~560 km |

---

*Phase 1 Complete*
