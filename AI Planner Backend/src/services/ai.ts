import { env } from '../config/env';
import { aiPlanSchema, type AiPlan } from '../schemas';
import { HOTEL_TIERS, PLACE_CATEGORIES, SLOTS, TRAVEL_STYLES, type TripPreferences } from '../types';
import { AppError } from '../utils';

export interface PlanRequest {
  destinationName: string;
  prefs: TripPreferences;
  placeCount: number;
}

// ---- JSON Schema given to the model (structured output, so we never parse free text) ----
const num = { type: 'number' };
const str = { type: 'string' };
const obj = (properties: Record<string, unknown>) => ({
  type: 'object', properties, required: Object.keys(properties), additionalProperties: false,
});
const arr = (items: unknown) => ({ type: 'array', items });
const coords = { lat: num, lng: num };

const PLAN_JSON_SCHEMA = obj({
  places: arr(obj({
    name: str, category: { type: 'string', enum: [...PLACE_CATEGORIES] }, slot: { type: 'string', enum: [...SLOTS] },
    styles: arr({ type: 'string', enum: [...TRAVEL_STYLES] }), costPerPerson: num, durationHrs: num, description: str, ...coords,
  })),
  hotels: arr(obj({ name: str, tier: { type: 'string', enum: [...HOTEL_TIERS] }, pricePerNight: num, area: str, ...coords })),
  restaurants: arr(obj({ name: str, cuisine: str, avgCostPerPerson: num, area: str, ...coords })),
});

/** Gemini's responseSchema wants upper-case types and rejects `additionalProperties`. */
const toGeminiSchema = (s: unknown): unknown => {
  if (Array.isArray(s)) return s.map(toGeminiSchema);
  if (s && typeof s === 'object') {
    return Object.fromEntries(
      Object.entries(s as Record<string, unknown>)
        .filter(([k]) => k !== 'additionalProperties')
        .map(([k, v]) => [k, k === 'type' && typeof v === 'string' ? v.toUpperCase() : toGeminiSchema(v)]),
    );
  }
  return s;
};

const SYSTEM = [
  'You are a travel research assistant for Indian travellers.',
  'Suggest only real places, hotels and restaurants that currently operate. Never invent names.',
  'All prices are in Indian rupees (INR), realistic for the current season.',
  'costPerPerson is the entry or activity fee per person (0 if free). pricePerNight is per room.',
  'lat and lng must be accurate decimal coordinates. Return JSON only.',
].join(' ');

const userPrompt = (r: PlanRequest) =>
  `Destination: ${r.destinationName}.
Traveller interests: ${r.prefs.styles.join(', ') || 'general sightseeing'}.
Travellers: ${r.prefs.travelers}. Trip length: ${r.prefs.days} days. Total budget: INR ${r.prefs.budget}.
Return ${r.placeCount} distinct places to visit that match the interests (mix free and paid; include slot: morning, afternoon or evening),
4 hotels covering budget, comfort and premium tiers, and 4 restaurants at different price points. Prefer places close together.`;

async function callGemini(prompt: string): Promise<unknown> {
  if (!env.GEMINI_API_KEY) throw new AppError(500, 'GEMINI_API_KEY is not set.');
  const apiKey = env.GEMINI_API_KEY.trim();
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${env.GEMINI_MODEL}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM }] },
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: 'application/json', responseSchema: toGeminiSchema(PLAN_JSON_SCHEMA), temperature: 0.6 },
    }),
    signal: AbortSignal.timeout(60000),
  });
  if (!res.ok) {
    let providerMessage = '';
    try {
      const providerError = await res.json() as { error?: { message?: string } };
      providerMessage = providerError.error?.message?.trim() ?? '';
    } catch {
      // Use the status-based fallback below if Gemini returns no JSON.
    }
    throw new AppError(
      502,
      providerMessage
        ? `Gemini error (${res.status}): ${providerMessage}`
        : `The AI service returned an error (${res.status}). Try again in a moment.`,
    );
  }
  const data = (await res.json()) as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
  return JSON.parse(data.candidates?.[0]?.content?.parts?.[0]?.text ?? 'null');
}

async function callOpenAI(prompt: string): Promise<unknown> {
  if (!env.OPENAI_API_KEY) throw new AppError(500, 'OPENAI_API_KEY is not set.');
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${env.OPENAI_API_KEY}` },
    body: JSON.stringify({
      model: env.OPENAI_MODEL,
      temperature: 0.6,
      messages: [{ role: 'system', content: SYSTEM }, { role: 'user', content: prompt }],
      response_format: { type: 'json_schema', json_schema: { name: 'trip_candidates', strict: true, schema: PLAN_JSON_SCHEMA } },
    }),
    signal: AbortSignal.timeout(60000),
  });
  if (!res.ok) throw new AppError(502, `The AI service returned an error (${res.status}). Try again in a moment.`);
  const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
  return JSON.parse(data.choices?.[0]?.message?.content ?? 'null');
}

/** Fixed Goa data so you can run the whole API with no keys. */
function callMock(r: PlanRequest): unknown {
  if (r.destinationName.toLowerCase() !== 'goa') throw new AppError(400, 'AI_PROVIDER=mock only knows Goa. Set AI_PROVIDER to gemini or openai for other destinations.');
  const pl = (name: string, category: string, slot: string, styles: string[], cost: number, hrs: number, description: string, lat: number, lng: number) =>
    ({ name, category, slot, styles, costPerPerson: cost, durationHrs: hrs, description, lat, lng });
  return {
    places: [
      pl('Baga Beach', 'Beach', 'morning', ['Relaxation', 'Adventure', 'Nightlife'], 300, 3, 'Wide sands with parasailing and beach shacks.', 15.5553, 73.7517),
      pl('Anjuna Beach and flea market', 'Food & Market', 'afternoon', ['Food', 'Culture'], 0, 2, 'Cliffside cafés and a Wednesday flea market.', 15.5736, 73.7413),
      pl('Fort Aguada', 'Heritage', 'afternoon', ['Culture', 'Nature'], 50, 2, 'A 17th-century Portuguese fort with a lighthouse.', 15.4925, 73.7737),
      pl('Chapora Fort', 'Heritage', 'evening', ['Culture', 'Adventure'], 0, 1.5, 'Hill climb to ruined ramparts above Vagator.', 15.605, 73.737),
      pl('Dudhsagar Falls', 'Nature', 'morning', ['Adventure', 'Nature'], 1200, 6, 'Four-tier waterfall reached by jeep safari.', 15.3144, 74.3143),
      pl('Basilica of Bom Jesus', 'Heritage', 'morning', ['Culture'], 0, 2, 'UNESCO-listed church in Old Goa.', 15.5009, 73.9116),
      pl('Palolem Beach', 'Beach', 'afternoon', ['Relaxation', 'Nature'], 0, 3, 'Calm crescent bay in South Goa.', 15.01, 74.0232),
      pl('Grande Island scuba', 'Adventure', 'morning', ['Adventure'], 2200, 4, 'Boat trip with beginner scuba and snorkelling.', 15.392, 73.8),
      pl('Fontainhas Latin Quarter', 'Heritage', 'morning', ['Culture', 'Food'], 0, 2, 'Painted Portuguese-era lanes in Panaji.', 15.4989, 73.8278),
      pl('Mandovi sunset cruise', 'Nightlife', 'evening', ['Relaxation', 'Nightlife'], 500, 1.5, 'River cruise with live music.', 15.5, 73.82),
    ],
    hotels: [
      { name: 'Candolim Backpacker Inn', tier: 'budget', pricePerNight: 1400, area: 'Candolim', lat: 15.518, lng: 73.762 },
      { name: 'Anjuna Palm Homestay', tier: 'comfort', pricePerNight: 2300, area: 'Anjuna', lat: 15.573, lng: 73.741 },
      { name: 'Saltwater Courtyard', tier: 'comfort', pricePerNight: 3600, area: 'Calangute', lat: 15.544, lng: 73.764 },
      { name: 'Laguna Cove Resort', tier: 'premium', pricePerNight: 8200, area: 'Benaulim', lat: 15.265, lng: 73.937 },
    ],
    restaurants: [
      { name: 'Fisherman’s Thali House', cuisine: 'Goan seafood thali', avgCostPerPerson: 350, area: 'Candolim', lat: 15.518, lng: 73.7625 },
      { name: 'Konkan Table', cuisine: 'Goan and Portuguese', avgCostPerPerson: 480, area: 'Panaji', lat: 15.499, lng: 73.828 },
      { name: 'Shack by the Shore', cuisine: 'Beach shack grill', avgCostPerPerson: 600, area: 'Baga', lat: 15.556, lng: 73.751 },
    ],
  };
}

/** Asks the model, validates with Zod, and retries once with the validation error if the output is malformed. */
export async function generatePlan(req: PlanRequest): Promise<AiPlan> {
  let prompt = userPrompt(req);
  for (let attempt = 0; attempt < 2; attempt++) {
    let raw: unknown;
    try {
      raw = env.AI_PROVIDER === 'gemini' ? await callGemini(prompt) : env.AI_PROVIDER === 'openai' ? await callOpenAI(prompt) : callMock(req);
    } catch (e) {
      if (e instanceof AppError) throw e;
      raw = null; // unparseable JSON: treat as invalid and retry
    }
    const parsed = aiPlanSchema.safeParse(raw);
    if (parsed.success) return parsed.data;
    prompt = `${userPrompt(req)}\n\nYour previous answer was invalid: ${parsed.error.issues.slice(0, 3).map((i) => `${i.path.join('.')} ${i.message}`).join('; ')}. Return corrected JSON.`;
  }
  throw new AppError(502, 'The AI returned an incomplete plan twice. Please try again.');
}
