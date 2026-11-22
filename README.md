# WanderLust

WanderLust is a travel planning web app: search hotels and flights, hire travel agents,
save bookmarks, get personalised hotel/flight/package recommendations and chat with an
AI travel assistant.

It runs **100% locally**: a local MongoDB database and local mock data, with no paid APIs,
no API keys and no cloud services.

- **Frontend:** React 18 (Create React App), Tailwind CSS, Framer Motion, React Router
- **Backend:** Node.js, Express, Mongoose (MongoDB), JWT authentication (cookie or Bearer)
- **Data:** `wanderlust_mock_data.xlsx` → `backend/data/mock-data.json` → local catalog + MongoDB seed

---

## Contents

1. [Requirements](#requirements)
2. [Quick start](#quick-start)
3. [Commands](#commands)
4. [Demo accounts](#demo-accounts)
5. [Project structure](#project-structure)
6. [How the data works](#how-the-data-works)
7. [Configuration (.env)](#configuration-env)
8. [API reference](#api-reference)
9. [Features](#features)
10. [UI theme](#ui-theme)
11. [Troubleshooting](#troubleshooting)
12. [Changes from the original FYP code](#changes-from-the-original-fyp-code)

---

## Requirements

| Tool | Version | Notes |
|---|---|---|
| Node.js | 18 or newer (tested on 22) | includes npm |
| MongoDB Community Server | 6+ (tested on 8.3) | install it as a Windows service so it starts automatically |
| Python 3 + `openpyxl` | optional | only needed to re-import the Excel mock data |

MongoDB must be listening on `mongodb://127.0.0.1:27017` (the default install).

---

## Quick start

From the project root (`WanderLust/`):

```bash
# 1. First time only: install everything, create backend/.env, load the mock data
npm run setup

# 2. Every time: start backend + frontend together
npm run dev
```

Then open **http://localhost:3000**.

- Backend API: http://localhost:8800
- Press **Ctrl+C** to stop both servers.

On Windows you can also double-click **`start-wanderlust.bat`**: it does the setup on the
first run and opens the backend and frontend in two windows.

---

## Commands

Run these from the project root:

| Command | What it does |
|---|---|
| `npm run dev` | Starts the backend (8800) and frontend (3000) together in one terminal |
| `npm run setup` | Installs all packages, creates `backend/.env` from `.env.example`, seeds the database |
| `npm run seed` | Reloads the mock users, agents, bookings and recommendations into MongoDB |

Inside `backend/`:

| Command | What it does |
|---|---|
| `npm start` | Starts the API with nodemon (auto-restart on changes) |
| `npm run seed` | Same as the root seed command |
| `npm run import-xlsx` | Rebuilds `data/mock-data.json` from the Excel file |

Inside `frontend/`:

| Command | What it does |
|---|---|
| `npm start` | Starts the React dev server on port 3000 |
| `npm run build` | Production build into `frontend/build/` |

---

## Demo accounts

After `npm run seed` (or `npm run setup`) every seeded account uses the password
**`Wanderlust@123`**.

| Role | Usernames |
|---|---|
| Travellers | `aria_bennett`, `liam_oconnor`, `sophia_martinez`, `zara_ahmed`, `fatima_khan`, … (20 total) |
| Travel agents | `claire_voyage`, `kenji_routes`, `mateo_explore`, `layla_horizons`, `lukas_alpine`, … (12 total) |

You can also create your own account from **Register** (traveller) or **SignUp as Agent**.

> Running `npm run seed` replaces only the seeded accounts; accounts you registered yourself
> are kept.

---

## Project structure

```
WanderLust/
├── package.json              # root scripts: dev / setup / seed (uses concurrently)
├── start-wanderlust.bat      # Windows one-click start
├── README.md
├── backend/                  # Express API
│   ├── index.js              # server entry: env check, MongoDB connect, routes
│   ├── .env.example          # copy to .env
│   ├── contollers/           # route handlers (folder name kept from the original code)
│   │   ├── auth.js           # register, login, agent registration
│   │   ├── hotel.js          # hotel search / detail / autocomplete / featured
│   │   ├── flight.js         # flight search / detail / airport autocomplete
│   │   ├── agent.js          # agent dashboard, hire requests, profile
│   │   └── user.js           # bookmarks, hire agents, preferences, recommendations, chatbot
│   ├── routes/               # Express routers (/api/auth, /api/hotels, ...)
│   ├── models/User.js        # User + discriminators: user (traveller) and agent
│   ├── utils/                # JWT verification, error helper
│   ├── data/
│   │   ├── mock-data.json    # generated from the Excel file (hotels, flights, airports, users, agents)
│   │   └── catalog.js        # local "travel API": returns Skyscanner-shaped responses
│   └── scripts/
│       ├── import_xlsx.py    # Excel → mock-data.json
│       └── seed.js           # mock-data.json → MongoDB (+ recommendations)
└── frontend/                 # React app
    ├── tailwind.config.js    # royal-blue theme + fonts
    └── src/
        ├── pages/            # hotel, flight, auth, user & agent dashboards, chatbot
        ├── components/       # header, navbar, cards, search, chatbot UI
        ├── context/AuthContext.js
        └── hooks/useFetch.js # axios wrapper (baseURL http://localhost:8800, cookies)
```

---

## How the data works

```
wanderlust_mock_data.xlsx
        │  python backend/scripts/import_xlsx.py
        ▼
backend/data/mock-data.json ──► backend/data/catalog.js ──► hotel / flight API endpoints
        │
        │  npm run seed
        ▼
MongoDB (wanderlust.users) ──► users, agents, bookings, bookmarks, recommendations
```

### Hotels, flights and airports (`data/catalog.js`)

The original project called the Skyscanner RapidAPI (`sky-scanner3`), which has since been
removed from RapidAPI. It is replaced by a local catalog that returns **the same response
shapes**, so the React pages work unchanged.

- **40 hotels** in 28 cities (16 from the spreadsheet, plus extra cities such as Karachi,
  Lahore, Islamabad, Lisbon, Seoul, Kyoto, Singapore, Cape Town, …).
- **40 airports** with coordinates, used for distance-based flight times and prices.
- **22 flights** from the spreadsheet / extras. Searches also return generated alternatives
  (different airlines, direct and 1-stop) so every route has a choice.
- **Missing data is generated**: any city or route that is not in the file gets stable,
  generated hotels or flights (the same search always returns the same results).
- Airline logos are generated locally as SVGs; hotel photos use Unsplash image URLs
  (the only part that needs an internet connection).

### Users, agents and recommendations (`scripts/seed.js`)

- Loads the 20 travellers and 12 agents, their hire requests / hired agents / cancellations,
  bookmarks and packages.
- Fixes problems in the spreadsheet: invalid ObjectIds, package rows linked to the wrong
  user id (linked by username instead), totals recalculated, placeholder passwords replaced.
- Computes **recommendations** for every traveller from their saved preferences:
  - `hotelPreferences`: best-matching hotels in their destination (interests, food,
    travel style, star rating and budget fit)
  - `flightPreferences`: cheapest flights for their route and dates
  - `packages`: hotel + flight combinations that fit their budget

### Updating the mock data

1. Edit `wanderlust_mock_data.xlsx` (keep the sheet names and column headers).
2. Rebuild the JSON and reseed:

```bash
cd backend
python scripts/import_xlsx.py "path/to/wanderlust_mock_data.xlsx"
npm run seed
```

(Without a path, the script looks for the file on the current user's Desktop.)

---

## Configuration (.env)

`backend/.env` (created from `backend/.env.example` by `npm run setup`):

| Variable | Required | Default | Purpose |
|---|---|---|---|
| `JWT` | yes | — | secret used to sign login tokens (any long random string) |
| `MONGO` | no | `mongodb://127.0.0.1:27017/wanderlust` | local MongoDB connection |
| `PORT` | no | `8800` | API port |
| `CLIENT_URL` | no | `http://localhost:3000` | allowed CORS origin |
| `API_KEY` | no | — | optional Google Gemini key for the chatbot; without it the local assistant answers |
| `GEMINI_MODEL` | no | `gemini-flash-latest` | Gemini model name (only used with `API_KEY`) |
| `SEED_PASSWORD` | no | `Wanderlust@123` | password given to seeded accounts |
| `RAPIDAPI_KEY`, `PYTHON_API_URL`, `FASTAPI_URL` | no | — | legacy settings, not used by the local version |

`.env` is git-ignored. Never commit real secrets.

---

## API reference

Base URL: `http://localhost:8800/api`. Protected routes use the `access_token` cookie set at
login (or an `Authorization: Bearer <token>` header).

### Auth — `/api/auth`
| Method | Path | Description |
|---|---|---|
| POST | `/register` | create a traveller `{ username, email, password }` |
| POST | `/registerAgent` | create a travel agent (phone, experience, languages, specialties, bio 50–300 chars, price, location) |
| POST | `/login` | `{ username, password }` → user + token, sets cookie |

### Hotels — `/api/hotels`
| Method | Path | Description |
|---|---|---|
| GET | `/autocomplete?query=par` | city suggestions |
| GET | `/?entityId=&checkin=&checkout=&min=&max=&page=` | hotel list for a city |
| GET | `/find/:id` | hotel detail (gallery, amenities, reviews, policies) |
| GET | `/featured?entityId=<city>` | featured hotels for the home page |
| GET | `/countByCity?cities=New York,London` | hotel counts per city |

### Flights — `/api/flights`
| Method | Path | Description |
|---|---|---|
| GET | `/autocomplete?query=kar` | airport suggestions |
| GET | `/getFlights?fromEntityId=KHI&toEntityId=IST&departDate=&returnDate=&tripType=two-way` | itineraries |
| GET | `/get/flightDetail/:id` | itinerary detail with booking options |

### Agents — `/api/agents`
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/getAgents` | – | all agents |
| GET | `/getAgent/:id` | – | one agent |
| GET | `/my-requests` | agent | pending hire requests |
| PATCH | `/request/:userId` | agent | `{ status: "approved" \| "rejected" }` |
| GET | `/my-clients` | agent | hired travellers |
| GET | `/my-cancelled-requests` | agent | rejected requests |
| PUT | `/profile` | agent | update profile |

### Users — `/api/users`
| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/request-agent/:agentId` | user | send a hire request `{ startDate, endDate }` |
| GET | `/get/my-requests` | user | pending requests |
| GET | `/get/my-agents` | user | hired agents |
| GET | `/get/my-cancelled-requests` | user | rejected requests |
| PATCH | `/bookmark` | user | toggle bookmark / booking `{ id, type, action }` |
| GET | `/get/bookmark-status?id=&type=` | user | bookmark state |
| PATCH | `/preferences` | user | save travel preferences |
| POST | `/chatbot` | – | `{ messages, preferences }` → `{ reply }` |
| GET | `/get/allhotelid?query=<city>` | – | hotel descriptions + ranking |
| POST | `/get/getBestHotels?userId=&city=` | – | rank hotels for a user and save them |
| POST | `/get/getBestFlights` | user | best flights for a route, saved to the user |
| GET | `/get/getAffordablePackages?checkin=&checkout=&budget=` | user | hotel + flight packages within budget |

---

## Features

- **Hotels:** city search with autocomplete, price filter, paging, detail page with gallery,
  facilities, reviews and policies, bookmarks.
- **Flights:** airport autocomplete, one-way and round trips, best / cheapest / fastest
  summary, detail page with booking options from several sellers.
- **Travel agents:** browse agents, send hire requests; agents approve or reject them
  and manage clients and their profile.
- **Recommendations:** preference-based hotel matching, best flights and budget packages.
- **AI chatbot:** travel planning assistant using the local catalog (or Google Gemini if an
  `API_KEY` is set).
- **Auth:** traveller and agent registration, JWT login (httpOnly cookie + Bearer support).

---

## UI theme

- Single **royal blue** brand palette (`#4169E1`) defined in `frontend/tailwind.config.js`.
  The older teal / emerald / indigo / cyan / blue palettes are mapped onto it, so the whole
  app shares one colour scheme. Green, red and orange stay for success, error and "deal" badges.
- Unified fonts bundled locally with `@fontsource`: **Inter** for text, **Poppins** for headings.
- Frontend source formatted with Prettier (`frontend/.prettierrc`).

---

## Troubleshooting

| Problem | Fix |
|---|---|
| "Signup failed" / "Cannot reach the server" | the backend is not running: start it with `npm run dev` |
| Backend exits with "Server not started… MongoDB" | start the MongoDB service (`services.msc` → MongoDB → Start) |
| `EADDRINUSE: port 8800` or "Something is already running on port 3000" | the app is already running in another terminal; stop it (Ctrl+C) or close that window |
| "Invalid credentials" | passwords are case-sensitive; seeded accounts use `Wanderlust@123` |
| Logged in as a deleted user | click **Logout** (the browser remembers the last session) |
| "Module not found" after installing packages | restart `npm run dev` |
| Missing env variable error | run `npm run setup` or copy `backend/.env.example` to `backend/.env` and set `JWT` |

---

## Changes from the original FYP code

- Removed the crash-on-start `node-fetch` imports (Node 18+ has `fetch` built in).
- Added `.env.example`, environment validation and DB-first startup.
- Replaced the removed Skyscanner RapidAPI and the missing Python matching service with a
  local catalog, mock data and a Node.js recommendation engine.
- Fixed: empty "My Requests" page, agent profile loading and saving (crash and unhashed
  password), round-trip flight search (`returnedDate` parameter), broken navigation links,
  broken city images, missing agent cities, the logout crash (framer-motion upgrade) and
  error messages on signup.
- Added the home page "featured" and "count by city" endpoints, the local chatbot and the
  royal blue UI theme.
- Root `npm run dev` / `setup` / `seed` scripts and a Windows start script.
