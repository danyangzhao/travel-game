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

export interface TripConstraints {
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
  revealed?: boolean;
}

export interface TravelerTruth {
  seed: string;
  persona: TravelerPersona;
  trip: TripConstraints;
  hidden: HiddenPreference[];
}

export interface Hotel {
  hotel_id: string;
  name: string;
  stars: number;
  price_per_night_usd: number;
  neighborhood: string;
  walk_score: number;
  tags: string[];
  lat?: number;
  lng?: number;
}

export interface Activity {
  id: string;
  title: string;
  tags: string[];
  est_cost_usd: number;
  time_slot?: 'morning' | 'afternoon' | 'evening';
}

export interface ScheduledActivity {
  activity: Activity;
  day: number;
}

export interface PlayerPlan {
  seed: string;
  destination: {
    city: string;
    country: string;
  };
  hotel: Hotel | null;
  selectedActivities: Activity[];
  scheduledActivities: ScheduledActivity[];
  notes: string;
  assumptions: string[];
}

export interface AIFeedback {
  submission: number;
  deltas: Array<{
    kind: 'reveal';
    level: 'hard' | 'soft' | 'hint';
    text: string;
  }>;
  hints: string[];
  nits: string[];
}

export interface ScoreRubric {
  budget: { score: number; out_of: number; notes: string };
  hotel: { score: number; out_of: number; notes: string };
  activities: { score: number; out_of: number; notes: string };
  logistics: { score: number; out_of: number; notes: string };
  assumptions: { score: number; out_of: number; notes: string };
  presentation: { score: number; out_of: number; notes: string };
}

export interface AIScore {
  score_total: number;
  rubric: ScoreRubric;
  pass: boolean;
  explanation_short: string;
  explanation_long: string;
}

export type GamePhase = 'landing' | 'briefing' | 'building' | 'feedback1' | 'building2' | 'final' | 'results';

export interface GameState {
  phase: GamePhase;
  traveler: TravelerTruth | null;
  playerPlan: PlayerPlan;
  feedback1: AIFeedback | null;
  feedback2: AIFeedback | null;
  finalScore: AIScore | null;
  timeRemaining: number;
  isTimerRunning: boolean;
  submissionCount: number;
  revealedPreferences: HiddenPreference[];
  activityStep: 'selection' | 'scheduling';
}