import { TravelerTruth } from '../types/game';

const TRAVELER_TEMPLATES: Omit<TravelerTruth, 'seed'>[] = [
  {
    persona: {
      name: "Cordelia V.",
      age: 54,
      wealth: "high",
      mobility: "moderate",
      vibe: ["boutique", "architectural", "quiet nights"],
      dealbreakers: ["no hostels", "no red-eye flights"],
      nice_to_have: ["walkable area", "art museums"],
      dislikes: ["chain hotels", "crowded bus tours"],
      notes: "Sleeps early, mild fragrance sensitivity"
    },
    trip: {
      origin_airport: "SFO",
      window: { earliest: "2025-09-10", latest: "2025-10-15", nights: 4 },
      budget_usd: 4200,
      climate_pref: { temp_c_min: 18, temp_c_max: 28, humidity_max: 70 },
      hotel: { min_stars: 4, pref_style: ["boutique", "design"], walk_score_min: 80 },
      activities: { themes: ["art", "architecture", "river"], pace: "medium" }
    },
    hidden: [
      { type: "hard", text: "Avoid humid climates" },
      { type: "soft", text: "River views are a plus" },
      { type: "hint", text: "They collect Bauhaus posters" }
    ]
  },
  {
    persona: {
      name: "Marcus T.",
      age: 28,
      wealth: "low",
      mobility: "high",
      vibe: ["adventure", "local", "off-the-beaten-path"],
      dealbreakers: ["no luxury hotels", "avoid tourist traps"],
      nice_to_have: ["outdoor activities", "street food", "hostels"],
      dislikes: ["resort areas", "guided tours"],
      notes: "Backpacker, loves hiking and local experiences"
    },
    trip: {
      origin_airport: "JFK",
      window: { earliest: "2025-08-01", latest: "2025-09-30", nights: 6 },
      budget_usd: 1200,
      climate_pref: { temp_c_min: 15, temp_c_max: 35, humidity_max: 90 },
      hotel: { min_stars: 2, pref_style: ["hostel", "budget"], walk_score_min: 60 },
      activities: { themes: ["hiking", "food", "nature"], pace: "fast" }
    },
    hidden: [
      { type: "hard", text: "Must have outdoor activities daily" },
      { type: "soft", text: "Prefers local neighborhoods over city centers" },
      { type: "hint", text: "Vegetarian diet" }
    ]
  },
  {
    persona: {
      name: "Eleanor K.",
      age: 72,
      wealth: "moderate",
      mobility: "low",
      vibe: ["cultural", "relaxed", "scenic"],
      dealbreakers: ["no walking tours over 2 hours", "avoid stairs"],
      nice_to_have: ["museums", "gardens", "comfortable seating"],
      dislikes: ["loud nightlife", "crowded places"],
      notes: "Uses mobility aid, prefers accessible venues"
    },
    trip: {
      origin_airport: "LAX",
      window: { earliest: "2025-04-15", latest: "2025-05-31", nights: 5 },
      budget_usd: 2800,
      climate_pref: { temp_c_min: 16, temp_c_max: 24, humidity_max: 65 },
      hotel: { min_stars: 3, pref_style: ["accessible", "central"], walk_score_min: 70 },
      activities: { themes: ["culture", "gardens", "history"], pace: "slow" }
    },
    hidden: [
      { type: "hard", text: "All venues must be wheelchair accessible" },
      { type: "soft", text: "Afternoon tea experiences preferred" },
      { type: "hint", text: "Loves botanical photography" }
    ]
  }
];

export function generateTraveler(seedOverride?: string): TravelerTruth {
  const seed = seedOverride || `${new Date().toISOString().split('T')[0]}-${Math.random().toString(36).substr(2, 6)}`;
  const template = TRAVELER_TEMPLATES[Math.floor(Math.random() * TRAVELER_TEMPLATES.length)];
  
  return {
    ...template,
    seed,
  };
}

export function getTravelerBySeed(seed: string): TravelerTruth {
  // In a real implementation, this would fetch from a database or cache
  // For now, generate deterministically based on seed
  const template = TRAVELER_TEMPLATES[seed.charCodeAt(seed.length - 1) % TRAVELER_TEMPLATES.length];
  return {
    ...template,
    seed,
  };
}