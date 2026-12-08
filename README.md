# Costigo — AI-assisted trip planning

Costigo helps travelers turn a destination, travel dates, and a budget into a practical trip plan. Explore destinations, build a day-by-day itinerary, view places on a map, and adjust transport or accommodation while keeping the estimated cost in view.

## What you can do

- **Explore destinations** — browse and filter places by name, state, and category.
- **Plan around your needs** — enter your origin, destination, trip length, travel party, budget, and preferred travel styles.
- **Get a day-by-day itinerary** — review suggested activities and meal stops organized into a trip schedule.
- **See your route** — use the interactive map to view itinerary locations and filter the map by day.
- **Manage the budget** — compare estimated trip costs with your budget, see suggestions when the plan is over budget, and review the effect of changes.
- **Adjust the plan** — compare transport options, switch accommodation, and add or remove activities.
- **Keep trips together** — create an account to save trips to the backend and view them later.

## How trip planning works

1. **Share your plans.** Choose where you are starting and going, how long you will travel, who is going, your budget, and the kinds of activities you enjoy.
2. **Generate a suggested itinerary.** The backend gathers candidate places and builds a day-by-day schedule. It calculates the costs and fits the plan to your budget.
3. **Review and refine.** Check the map, activities, accommodation, transport, and budget. Change options to see the updated estimate.
4. **Save your trip.** Sign in to keep generated trips with your account and access them from **My Trips**.

The photos below show destinations featured in the app; they are illustrative, not screenshots of the interface.

| **1. Choose a destination** | **2. Build a trip plan** |
|---|---|
| ![Goa beach](https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=800&q=80) | ![Jaipur architecture](https://images.unsplash.com/photo-1599661046827-dacff0c0f628?auto=format&fit=crop&w=800&q=80) |
| **3. Review routes and costs** | **4. Refine and save your trip** |
| ![Manali mountains](https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=800&q=80) | ![Kerala landscape](https://images.unsplash.com/photo-1593693397690-362cb9666fc0?auto=format&fit=crop&w=800&q=80) |

## What to know about the plans

Costigo is a **trip-planning tool, not a booking service**. It does not reserve flights, rooms, or activities. Prices and travel costs are estimates and may differ from what providers charge. Google Maps/Places integration is optional; without a Google key, places are not verified and the app uses estimated rather than live driving distances.

The backend defaults to `AI_PROVIDER=mock`, which uses sample Goa planning data and does not need an AI provider key. You still need MongoDB configured to run the backend. Gemini and OpenAI can be configured as alternative providers.

## Run the project locally

### Requirements

- Node.js 18.18 or later and npm.
- MongoDB, running locally or available through a connection string.

### 1. Install dependencies

From the repository root, run:

```powershell
node setup.js
```

This installs dependencies in both app folders. It does **not** start either server.

### 2. Configure the backend

If you do not already have a backend environment file, create one:

```powershell
if (-not (Test-Path "AI Planner Backend\.env")) {
  Copy-Item "AI Planner Backend\.env.example" "AI Planner Backend\.env"
}
```

Set `MONGODB_URI`, `JWT_ACCESS_SECRET`, and `JWT_REFRESH_SECRET` in `AI Planner Backend\.env`. Keep API keys and secrets in `.env`; do not commit them.

### 3. Connect and start the frontend

If you do not already have a frontend environment file, create one:

```powershell
if (-not (Test-Path "AI Planner Frontend\.env")) {
  Copy-Item "AI Planner Frontend\.env.example" "AI Planner Frontend\.env"
}
```

Set this value in `AI Planner Frontend\.env`:

```text
VITE_API_URL=http://localhost:5000/api
```

Open two terminals at the repository root and start each app:

**Terminal 1 — backend**

```powershell
Set-Location "AI Planner Backend"
npm run dev
```

**Terminal 2 — frontend**

```powershell
Set-Location "AI Planner Frontend"
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) to use the app. The backend health endpoint is [http://localhost:5000/api/health](http://localhost:5000/api/health).

## Project structure

- `AI Planner Frontend/` — React, TypeScript, Redux Toolkit, Vite, Tailwind CSS, and Leaflet.
- `AI Planner Backend/` — Express, TypeScript, MongoDB/Mongoose, authentication, and trip-planning API.
- `setup.js` — installs the dependencies for both apps and prints the manual start commands.

For frontend-specific details and API endpoints, see the [frontend README](<AI Planner Frontend/README.md>) and [backend README](<AI Planner Backend/README.md>).
