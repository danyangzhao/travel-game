# Travel Planner Game — MVP Build Spec

A fast, replayable web game where you play as a travel planner racing a timer to assemble a trip for an eccentric traveler with partially hidden preferences. You get two submissions for iterative feedback, then a final lock. An AI judge scores your plan vs. the traveler’s true preferences.

---

## 0) TL;DR for Cursor (Offline‑First MVP)

- **Stack**: Next.js 14 (App Router) + TypeScript + Tailwind + shadcn/ui + Zustand (client state).
- **Storage**: JSON fixtures (checked into repo) for cities, hotels, and climate summaries. Optional SQLite (via Prisma) for persistence/leaderboards.
- **Networking**: **No external APIs**. All data is local; gameplay is fully offline-compatible.
- **AI/Judge**: Deterministic, rule‑based evaluator in pure TypeScript. Abstracted behind a `JudgeProvider` so you can later swap to an LLM without touching UI.
- **Integration Ports (future)**: `HotelProvider`, `ClimateProvider`, `PoiProvider`, `JudgeProvider` — current build ships with stub implementations reading local fixtures.
- **Gameplay Loop**: Generate traveler → reveal initial preferences → 5‑minute build → Submit #1 → feedback & partial reveals → Submit #2 → Final lock → rule‑based scoring.

---

## 1) Game Design

### 1.1 Core Loop

1. **Brief**: Player sees traveler persona, budget, dates, origin, initial constraints.
2. **Assemble Plan**: Choose destination city, 1 hotel (w/ live price), and 4–8 activities over 2–4 days.
3. **Budget Meter** updates as you add items.
4. **Submit #1**: AI evaluates, reveals 2–3 additional hidden prefs + hints.
5. **Adjust** within timer; **Submit #2**.
6. **Final Lock**: AI scores vs. truth. Score ≥ threshold = win.

### 1.2 Hidden Preferences & Assumptions

- Traveler has **required** and **nice-to-have** prefs. Some are hidden initially (e.g., dislikes chain hotels; hates red-eye flights; needs walkability ≥ 80; wants warm-but-not-humid climate).
- Player earns bonus points for **reasonable inferences** (e.g., wealthy → avoid 2★) and loses small points for **overfitting** (needless luxury if budget tight).
- Hidden prefs reveal cadence: after each submission, expose **1 hard constraint** + **1 soft preference** + **1 hint**.

### 1.3 Win Condition & Scoring

- **Threshold**: 80/100 for a win (MVP).
- Weighted rubric (adjustable):
  - Budget adherence: 25
  - Hotel match (class, location fit, review score): 25
  - Activities alignment (themes, pace, traveler mobility): 20
  - Logistics realism (travel times, day packing, weather suitability): 15
  - Assumption quality (plausible inferences, penalty for wild guesses): 10
  - Presentation completeness (clear day-by-day): 5

### 1.4 Difficulty & Replayability

- **Daily Challenge** (seeded traveler ID) with a global leaderboard.
- **Practice Mode** (no leaderboard, generous timer).
- Adjustable timer: 3 / 5 / 8 minutes.
- Themes: “Shoestring Backpacker”, “Celeb on the Low”, “Mobility-Conscious”, “Food Purist”, “Storm Chaser”, etc.

### 1.5 Anti-cheese & Fairness

- Deterministic seeds per challenge; cache the traveler+truth for all players in that seed.
- Validate “hotel” is from API with real price & city bounds.
- Clamp activities to allowable catalog; each has tags (nature, history, nightlife, family).
- AI judge outputs **explanations + citations** against truth JSON; players see a short version.

---

## 2) Data Contracts

### 2.1 Traveler Truth (server-only)

```json
{
  "seed": "2025-08-16-DC-001",
  "persona": {
    "name": "Cordelia V.",
    "age": 54,
    "wealth": "high",
    "mobility": "moderate",
    "vibe": ["boutique", "architectural", "quiet nights"],
    "dealbreakers": ["no hostels", "no red-eye flights", "avoid humid climates"],
    "nice_to_have": ["walkable area", "art museums", "river views"],
    "dislikes": ["chain hotels", "crowded bus tours"],
    "notes": "Sleeps early, mild fragrance sensitivity"
  },
  "trip": {
    "origin_airport": "SFO",
    "window": { "earliest": "2025-09-10", "latest": "2025-10-15", "nights": 4 },
    "budget_usd": 4200,
    "climate_pref": { "temp_c_min": 18, "temp_c_max": 28, "humidity_max": 70 },
    "hotel": { "min_stars": 4, "pref_style": ["boutique", "design"], "walk_score_min": 80 },
    "activities": { "themes": ["art", "architecture", "river"], "pace": "medium" }
  },
  "hidden": [
    { "type": "hard", "key": "dealbreakers[2]", "text": "Avoid humid climates." },
    { "type": "soft", "key": "nice_to_have[2]", "text": "River views are a plus." },
    { "type": "hint", "text": "They collect Bauhaus posters." }
  ]
}
```

### 2.2 Player Plan (client → server)

```json
{
  "seed": "2025-08-16-DC-001",
  "player_id": "anon-123",
  "destination": { "city": "Prague", "country": "CZ" },
  "dates": { "check_in": "2025-09-20", "check_out": "2025-09-24" },
  "hotel": {
    "provider": "amadeus",
    "hotel_id": "CZPRG17",
    "name": "Maximilian Hotel",
    "stars": 4,
    "price_total_usd": 1180,
    "lat": 50.089,
    "lng": 14.429,
    "walk_score": 90
  },
  "activities": [
    { "day": 1, "title": "Old Town architecture wander", "tags": ["architecture", "walkable"], "est_cost_usd": 0 },
    { "day": 2, "title": "Private Vltava evening cruise", "tags": ["river", "quiet"], "est_cost_usd": 220 },
    { "day": 3, "title": "DOX art center & design district", "tags": ["art", "design"], "est_cost_usd": 30 }
  ],
  "notes": "Chose shoulder season for mild weather; avoided chain hotels.",
  "assumptions": ["wealthy ⇒ avoid hostels", "fragrance sensitivity ⇒ skip perfumery tours"]
}
```

### 2.3 AI Feedback (server → client)

```json
{
  "submission": 1,
  "deltas": [
    { "kind": "reveal", "level": "hard", "text": "Avoid humid climates." },
    { "kind": "reveal", "level": "soft", "text": "River views are a plus." }
  ],
  "hints": [
    "Consider a hotel explicitly tagged as boutique/design.",
    "Check seasonal humidity for your dates."
  ],
  "nits": [
    "Cruise time conflicts with early bedtime preference."
  ]
}
```

### 2.4 AI Score (final)

```json
{
  "score_total": 84,
  "rubric": {
    "budget": { "score": 22, "out_of": 25, "notes": "~$3.2k under cap" },
    "hotel": { "score": 21, "out_of": 25, "notes": "Boutique ✓, 4★ ✓, chains avoided ✓" },
    "activities": { "score": 15, "out_of": 20, "notes": "Strong art/architecture, pace OK" },
    "logistics": { "score": 12, "out_of": 15, "notes": "Walkable ✓; cruise ends late ✗" },
    "assumptions": { "score": 9, "out_of": 10, "notes": "Good inference on humidity risk" },
    "presentation": { "score": 5, "out_of": 5 }
  },
  "pass": true,
  "explanation_short": "Meets budget and vibe; minor clash with bedtime.",
  "explanation_long": "Hotel matches boutique preference and walkability threshold. Activities align with art/architecture. September humidity ~60% falls within tolerance. Evening cruise minor conflict with early bedtime."
}
```

---

## 3) Content & Catalog

### 3.1 Activities (generic but tagged)

- Store a small **activity template catalog** with tags and default costs. Example rows:
  - Elephant Safari (nature, wildlife, remote, half-day, est \$100)
  - Street Food Crawl (food, local, group, 3h, est \$40)
  - Museum Day (art, culture, indoor, full-day, est \$25)
  - Sunset River Cruise (romance, quiet, 2h, est \$120)
- Localize by destination via tag rules (e.g., **river** tag only visible for river cities; **safari** hidden unless region supports it). MVP can keep it generic and always available.

### 3.2 Hotels (local fixtures)

- Ship a **small, curated hotel dataset** per city in `/data/hotels.json`. Each entry has stable pricing so runs are deterministic.
- Fields: `city`, `hotel_id`, `name`, `stars`, `price_per_night_usd`, `neighborhood`, `walk_score`, `tags` (e.g., `boutique`, `design`, `chain`).
- Pricing policy: set per‑city ranges (e.g., NYC 200–550, Lisbon 90–220) and seed a few outliers.

**Example**

```json
{
  "city": "Lisbon",
  "hotels": [
    { "hotel_id": "LIS-01", "name": "Memmo Alfama", "stars": 4, "price_per_night_usd": 180, "neighborhood": "Alfama", "walk_score": 88, "tags": ["boutique", "river"] },
    { "hotel_id": "LIS-02", "name": "Corpo Santo", "stars": 5, "price_per_night_usd": 260, "neighborhood": "Chiado", "walk_score": 93, "tags": ["luxury", "design"] },
    { "hotel_id": "LIS-03", "name": "Budget Baixa Inn", "stars": 3, "price_per_night_usd": 95, "neighborhood": "Baixa", "walk_score": 96, "tags": ["value"] }
  ]
}
```

### 3.3 Climate & Season Guard (local)

- Ship `/data/climate.json` with **monthly average** temperature and a coarse humidity band per city.
- On date select, read the entry for that city/month and compare with the traveler’s climate prefs.
- Output ✅ if inside range, ⚠️ if borderline, and ✗ if outside.

**Example**

```json
{
  "Lisbon": {
    "sep": { "t_min_c": 18, "t_max_c": 27, "humidity_band": "moderate" },
    "oct": { "t_min_c": 15, "t_max_c": 23, "humidity_band": "moderate" }
  }
}
```

- Use **Open‑Meteo Climate/Historical API** to quickly check temp & humidity ranges for chosen dates to validate climate preferences (MVP: coarse check).

---

## 4) UX Flow (MVP Wireframe Notes)

1. **Landing** → CTA: “Start 5‑min Challenge”.
2. **Brief Panel (left)**: persona card, budget, dates window, origin, initial constraints, timer.
3. **Builder (center)**:
   - Destination selector (typeahead) → show city info chip (country, season note).
   - Hotel picker (from local fixtures) → list view with star rating, nightly estimate, “neighborhood” text tag; select 1.
   - Day-by-day itinerary list; add activity templates; simple drag to reorder.
4. **Right Rail**: Budget meter, **offline climate check** (✅/⚠️ from local table), hotel quality meter, assumptions editor.
5. **Submit** button → Feedback modal with reveals + hints.
6. **Final Lock** → Results screen with score breakdown + share image.

Accessibility: keyboard-only navigation; readable contrasts; timers are **pausable once** in Practice Mode.

---

## 5) System Architecture

### 5.1 Modules

- `gen/traveler`: deterministic persona truth per seed; stored server-only.
- `providers/hotel`: **StubHotelProvider** loads from `/data/hotels.json`.
- `providers/climate`: **StubClimateProvider** reads `/data/climate.json`.
- `providers/poi`: optional, reads `/data/pois.json` (for city flavor text only).
- `judge/feedback` & `judge/score`: **Rule-based** JSON comparators; no network calls. Swappable via `JudgeProvider` interface.

### 5.2 Data Model (Prisma optional)

```prisma
// If you want persistence beyond local state:
model GameSeed {
  id         String   @id @default(cui
```
