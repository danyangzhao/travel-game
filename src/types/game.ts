export interface City {
  city: string;
  country: string;
  country_name: string;
  region: string;
  timezone: string;
  currency: string;
  language: string;
}

export interface Hotel {
  hotel_id: string;
  name: string;
  stars: number;
  price_per_night_usd: number;
  neighborhood: string;
  walk_score: number;
  tags: string[];
  description: string;
}

export interface Activity {
  id: string;
  title: string;
  description: string;
  tags: string[];
  duration_hours: number;
  est_cost_usd: number;
  pace: 'slow' | 'medium' | 'fast';
  mobility_friendly: boolean;
  time_slots: string[];
}

export interface Restaurant {
  id: string;
  name: string;
  cuisine: string;
  price_range: string;
  neighborhood: string;
  rating: number;
  tags: string[];
  description: string;
  avg_meal_cost: number;
}

export interface TimeSlot {
  hour: number;
  time: string;
  activity?: {
    id: string;
    title: string;
    duration_hours: number;
    est_cost_usd: number;
    tags: string[];
  };
  restaurant?: {
    id: string;
    name: string;
    cuisine: string;
    avg_meal_cost: number;
  };
}

export interface ClimateData {
  t_min_c: number;
  t_max_c: number;
  humidity_band: 'low' | 'moderate' | 'high';
}

export interface TravelerPersona {
  name: string;
  age: number;
  wealth: 'low' | 'moderate' | 'high';
  mobility: 'low' | 'moderate' | 'high';
  vibe: string[];
  dealbreakers: string[];
  nice_to_have: string[];
  dislikes: string[];
  notes: string;
}

export interface TripRequirements {
  origin_airport: string;
  window: {
    earliest: string;
    latest: string;
    nights: number;
  };
  budget_usd: number;
  climate_pref: {
    temp_c_min: number;
    temp_c_max: number;
    humidity_max: number;
  };
  hotel: {
    min_stars: number;
    pref_style: string[];
    walk_score_min: number;
  };
  activities: {
    themes: string[];
    pace: 'slow' | 'medium' | 'fast';
  };
}

export interface HiddenPreference {
  type: 'hard' | 'soft' | 'hint';
  key?: string;
  text: string;
}

export interface TravelerTruth {
  seed: string;
  persona: TravelerPersona;
  trip: TripRequirements;
  hidden: HiddenPreference[];
}

export interface PlayerPlan {
  seed: string;
  player_id: string;
  destination: {
    city: string;
    country: string;
  };
  dates: {
    check_in: string;
    check_out: string;
  };
  hotel: Hotel & {
    provider: string;
    price_total_usd: number;
    lat: number;
    lng: number;
  };
  activities: Array<{
    day: number;
    title: string;
    tags: string[];
    est_cost_usd: number;
  }>;
  timeSlots: {
    [day: number]: TimeSlot[];
  };
  notes: string;
  assumptions: string[];
}

export interface AIFeedback {
  submission: number;
  deltas: Array<{
    kind: 'reveal';
    level: 'hard' | 'soft';
    text: string;
  }>;
  hints: string[];
  nits: string[];
}

export interface RubricScore {
  score: number;
  out_of: number;
  notes: string;
}

export interface AIScore {
  score_total: number;
  rubric: {
    budget: RubricScore;
    hotel: RubricScore;
    activities: RubricScore;
    logistics: RubricScore;
    assumptions: RubricScore;
    presentation: RubricScore;
  };
  pass: boolean;
  explanation_short: string;
  explanation_long: string;
}

export interface GameState {
  currentStep: 'brief' | 'planning' | 'feedback1' | 'planning2' | 'feedback2' | 'final' | 'results';
  traveler: TravelerTruth | null;
  playerPlan: PlayerPlan | null;
  feedback: AIFeedback | null;
  finalScore: AIScore | null;
  timeRemaining: number;
  isTimerRunning: boolean;
}

export interface GameSettings {
  timerMinutes: 3 | 5 | 8;
  mode: 'challenge' | 'practice';
}
