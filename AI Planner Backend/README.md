# AI Travel Planner API

Node.js, Express, TypeScript, MongoDB (Mongoose), Zod, JWT. Works with the React frontend in `ai-travel-planner`.

## Run it

```bash
cp .env.example .env     # then edit the secrets and MONGODB_URI
npm install
npm run dev              # http://localhost:5000
npm run build && npm start
```

`AI_PROVIDER=mock` (the default) needs no API keys and returns fixed Goa data, so you can test the whole flow immediately.
For real destinations set `AI_PROVIDER=gemini` or `openai` and add the key. Add `GOOGLE_MAPS_API_KEY` to verify places and use real driving distances.

## How a trip is generated (`src/services/planner.ts`)

1. Geocode origin and destination (built-in table, then Google Places).
2. The AI returns **candidates only** (places, hotels, restaurants) as strict JSON, validated with Zod and retried once if invalid (`services/ai.ts`).
3. Each candidate is checked with Google Places. Places that do not exist near the destination are dropped (`meta.droppedPlaces`). Lookups are cached in MongoDB for 30 days.
4. Real driving distance comes from the Routes API (falls back to an estimate).
5. **Code, not the AI,** groups places into days, prices everything and fits the plan to the budget (`services/budget.ts`, same formulas as the frontend).
6. Signed-in users get the trip saved to MongoDB.

Without a Google key the AI's own coordinates are used and `meta.placesVerified` is `false`.

## Endpoints

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/api/health` | no | Status and enabled providers |
| GET | `/api/destinations` | no | Available destinations for the Explore and Plan pages |
| POST | `/api/auth/register` | no | `{ name, email, password }` returns user + tokens |
| POST | `/api/auth/login` | no | `{ email, password }` |
| POST | `/api/auth/refresh` | no | `{ refreshToken }` returns a new pair |
| POST | `/api/auth/logout` | yes | Revokes all refresh tokens |
| GET | `/api/auth/me` | yes | Current user |
| POST | `/api/trips/generate` | optional | Body is `TripPreferences`. Saved if signed in. Send `Accept: text/event-stream` for progress events |
| GET | `/api/trips` | yes | Your saved trips |
| GET | `/api/trips/:id` | yes | One trip |
| PATCH | `/api/trips/:id` | yes | `{ selectedTransport?, hotelId?, removeActivities? }`, budget is recalculated on the server |
| DELETE | `/api/trips/:id` | yes | Delete |

```bash
curl -X POST localhost:5000/api/trips/generate -H "Content-Type: application/json" \
  -d '{"origin":"Ahmedabad","destination":"goa","days":5,"budget":25000,"travelers":2,"styles":["Adventure","Relaxation"],"startDate":""}'
```

## Connect the React app

In the frontend `.env`: `VITE_API_URL=http://localhost:5000/api`. Its `aiService.generateTrip` already calls `POST /trips/generate`.
Access tokens last 15 minutes; refresh tokens 30 days. On mobile store them in `expo-secure-store`.

## Security and cost controls

Helmet, CORS allow-list, 100 kb body limit, bcrypt (cost 12), generic login errors, auth rate limit (30 per 15 min),
generation limit (10 per hour per user or IP), Places field masks, Places cache. Keep all keys on the server.

## Known limits

- Hotel prices and train/bus fares are estimates. There is no public IRCTC API and Google Places has no live room rates.
  Plug in a partner API in `services/transport.ts` and for hotels.
- Add tests and a refresh-token strategy that suits your deployment (httpOnly cookie for web) before going to production.
