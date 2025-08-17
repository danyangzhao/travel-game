import { TravelerTruth, TravelerPersona, TripRequirements, HiddenPreference } from '@/types/game';

const PERSONAS = [
  {
    name: "Cordelia V.",
    age: 54,
    wealth: "high" as const,
    mobility: "moderate" as const,
    vibe: ["boutique", "architectural", "quiet nights"],
    dealbreakers: ["no hostels", "no red-eye flights", "avoid humid climates"],
    nice_to_have: ["walkable area", "art museums", "river views"],
    dislikes: ["chain hotels", "crowded bus tours"],
    notes: "Sleeps early, mild fragrance sensitivity"
  },
  {
    name: "Marcus T.",
    age: 28,
    wealth: "moderate" as const,
    mobility: "high" as const,
    vibe: ["adventure", "local", "authentic"],
    dealbreakers: ["no luxury hotels", "avoid tourist traps"],
    nice_to_have: ["street food", "local markets", "photography spots"],
    dislikes: ["overpriced restaurants", "guided tours"],
    notes: "Photography enthusiast, prefers authentic experiences"
  },
  {
    name: "Eleanor R.",
    age: 67,
    wealth: "high" as const,
    mobility: "low" as const,
    vibe: ["luxury", "comfort", "cultural"],
    dealbreakers: ["no stairs", "no long walks", "avoid cold weather"],
    nice_to_have: ["concierge service", "fine dining", "cultural sites"],
    dislikes: ["budget accommodations", "fast food"],
    notes: "Prefers accessible venues, enjoys classical music"
  },
  {
    name: "Alex K.",
    age: 35,
    wealth: "low" as const,
    mobility: "high" as const,
    vibe: ["budget", "social", "nightlife"],
    dealbreakers: ["no expensive hotels", "avoid early bedtimes"],
    nice_to_have: ["hostels", "bars", "live music"],
    dislikes: ["luxury hotels", "quiet areas"],
    notes: "Backpacker style, loves meeting people"
  }
];

const ORIGIN_AIRPORTS = ["SFO", "JFK", "LAX", "ORD", "LHR", "CDG", "NRT", "SYD"];

const DESTINATIONS = [
  { city: "New York", country: "US" },
  { city: "Los Angeles", country: "US" },
  { city: "Chicago", country: "US" },
  { city: "Houston", country: "US" },
  { city: "Phoenix", country: "US" },
  { city: "Philadelphia", country: "US" },
  { city: "San Antonio", country: "US" },
  { city: "San Diego", country: "US" },
  { city: "Dallas", country: "US" },
  { city: "San Jose", country: "US" }
];

function simpleHash(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return Math.abs(hash);
}

function seededRandom(seed: string, index: number = 0): number {
  const hash = simpleHash(seed + index.toString());
  return (hash % 1000) / 1000;
}

function pickFromArray<T>(array: T[], seed: string, index: number): T {
  const random = seededRandom(seed, index);
  const index_ = Math.floor(random * array.length);
  return array[index_];
}

function generateDates(seed: string): { earliest: string; latest: string; nights: number } {
  const baseDate = new Date('2025-06-01');
  const daysOffset = Math.floor(seededRandom(seed, 0) * 120); // 4 months range
  const nights = Math.floor(seededRandom(seed, 1) * 3) + 3; // 3-5 nights
  
  const startDate = new Date(baseDate);
  startDate.setDate(startDate.getDate() + daysOffset);
  
  const endDate = new Date(startDate);
  endDate.setDate(endDate.getDate() + nights);
  
  return {
    earliest: startDate.toISOString().split('T')[0],
    latest: endDate.toISOString().split('T')[0],
    nights
  };
}

function generateBudget(wealth: string, seed: string): number {
  const baseBudgets = {
    low: [800, 1500],
    moderate: [1500, 3000],
    high: [3000, 6000]
  };
  
  const [min, max] = baseBudgets[wealth as keyof typeof baseBudgets];
  const random = seededRandom(seed, 2);
  return Math.floor(min + random * (max - min));
}

function generateClimatePrefs(seed: string): { temp_c_min: number; temp_c_max: number; humidity_max: number } {
  const tempMin = Math.floor(seededRandom(seed, 3) * 20) + 10; // 10-30°C
  const tempMax = tempMin + Math.floor(seededRandom(seed, 4) * 15) + 5; // 5-20°C range
  const humidityMax = Math.floor(seededRandom(seed, 5) * 30) + 60; // 60-90%
  
  return { temp_c_min: tempMin, temp_c_max: tempMax, humidity_max: humidityMax };
}

function generateHiddenPreferences(persona: TravelerPersona, seed: string): HiddenPreference[] {
  const hidden: HiddenPreference[] = [];
  
  // Add some hidden dealbreakers
  if (seededRandom(seed, 6) > 0.7) {
    hidden.push({
      type: 'hard',
      key: 'dealbreakers[2]',
      text: 'Avoid humid climates.'
    });
  }
  
  if (seededRandom(seed, 7) > 0.7) {
    hidden.push({
      type: 'hard',
      key: 'dealbreakers[3]',
      text: 'No red-eye flights.'
    });
  }
  
  // Add some hidden nice-to-haves
  if (seededRandom(seed, 8) > 0.6) {
    hidden.push({
      type: 'soft',
      key: 'nice_to_have[2]',
      text: 'River views are a plus.'
    });
  }
  
  if (seededRandom(seed, 9) > 0.6) {
    hidden.push({
      type: 'soft',
      key: 'nice_to_have[3]',
      text: 'Art museums preferred.'
    });
  }
  
  // Add hints
  const hints = [
    'They collect Bauhaus posters.',
    'Prefers quiet neighborhoods.',
    'Enjoys photography.',
    'Loves local markets.',
    'Appreciates good design.'
  ];
  
  const hintIndex = Math.floor(seededRandom(seed, 10) * hints.length);
  hidden.push({
    type: 'hint',
    text: hints[hintIndex]
  });
  
  return hidden;
}

export function generateTraveler(seed: string): TravelerTruth {
  const persona = pickFromArray(PERSONAS, seed, 0);
  const originAirport = pickFromArray(ORIGIN_AIRPORTS, seed, 1);
  const dates = generateDates(seed);
  const budget = generateBudget(persona.wealth, seed);
  const climatePrefs = generateClimatePrefs(seed);
  
  const trip: TripRequirements = {
    origin_airport: originAirport,
    window: dates,
    budget_usd: budget,
    climate_pref: climatePrefs,
    hotel: {
      min_stars: persona.wealth === 'high' ? 4 : persona.wealth === 'moderate' ? 3 : 2,
      pref_style: persona.vibe.filter(v => ['boutique', 'design', 'luxury'].includes(v)),
      walk_score_min: persona.mobility === 'low' ? 90 : 70
    },
    activities: {
      themes: persona.vibe,
      pace: persona.mobility === 'low' ? 'slow' : persona.mobility === 'high' ? 'fast' : 'medium'
    }
  };
  
  const hidden = generateHiddenPreferences(persona, seed);
  
  return {
    seed,
    persona,
    trip,
    hidden
  };
}
