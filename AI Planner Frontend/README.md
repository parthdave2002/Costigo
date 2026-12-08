# Wayfare: AI Travel Planner (web)

React 18, TypeScript, Redux Toolkit, Tailwind CSS, React Router, Leaflet (OpenStreetMap, no API key needed).

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # typecheck + production build
```

## What is included

- **Plan a trip**: form (origin, destination, days, travellers, budget, styles) with live per-person budget check.
- **Itinerary**: day-by-day plan grouped by location, dinner pick per day, remove activities.
- **Smart budget**: calculated in code (`src/utils/budget.ts`), with over-budget warnings and money-saving tips.
- **Transport and stay**: switch train, bus, flight or car, and swap hotels. The budget recalculates through Redux.
- **Interactive map**: numbered pins and dashed routes per day, filter by day.
- **Explore**: search and filter destinations, jump straight into planning.
- **My trips**: saved to localStorage, filter upcoming and past, delete.
- **Backend authentication**: JWT login/register, refresh, logout and current user handled through the API and Redux.
- **Dynamic destinations**: Explore loads destinations from `GET /api/destinations` and stores them in Redux.

## Structure

```
src/
  store/            Redux store (planner, trips, auth) + localStorage persistence
  services/aiService.ts   Trip generator (local mock, or POST {VITE_API_URL}/trips/generate)
  utils/budget.ts   All cost maths
  data/destinations.ts    Sample destinations, places, hotels, restaurants
  components/ pages/ types/
```

## Connecting the real backend

1. Set `VITE_API_URL` in `.env` (see `.env.example`).
2. Your Express route `POST /trips/generate` receives `TripPreferences` and returns a `Trip` (see `src/types`).
3. On the server: AI returns JSON, validate with Zod, verify places with Google Places, routes with the Routes API, compute budget with the same formulas.
4. Replace `src/data/destinations.ts` usage in the Explore page with an API call, and `authSlice` with your login endpoint.

Hotel and restaurant names in the sample data are fictional. Prices are planning estimates.
