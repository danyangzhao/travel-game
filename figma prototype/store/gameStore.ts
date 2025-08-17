import { create } from 'zustand';
import { GameState, GamePhase, TravelerTruth, PlayerPlan, Activity, Hotel, ScheduledActivity } from '../types/game';
import { generateTraveler } from '../data/travelers';
import { evaluateSubmission, scoreFinalPlan } from '../judge/evaluator';

interface GameActions {
  startNewGame: () => void;
  setPhase: (phase: GamePhase) => void;
  updatePlayerPlan: (updates: Partial<PlayerPlan>) => void;
  selectHotel: (hotel: Hotel) => void;
  setActivityStep: (step: 'selection' | 'scheduling') => void;
  toggleActivitySelection: (activity: Activity) => void;
  scheduleActivity: (activityId: string, day: number) => void;
  unscheduleActivity: (activityId: string) => void;
  clearActivitySchedule: () => void;
  submitPlan: () => void;
  startTimer: (minutes: number) => void;
  pauseTimer: () => void;
  resumeTimer: () => void;
  tick: () => void;
  addAssumption: (assumption: string) => void;
  removeAssumption: (index: number) => void;
}

const initialPlayerPlan: PlayerPlan = {
  seed: '',
  destination: { city: '', country: '' },
  hotel: null,
  selectedActivities: [],
  scheduledActivities: [],
  notes: '',
  assumptions: [],
};

const initialState: GameState = {
  phase: 'landing',
  traveler: null,
  playerPlan: initialPlayerPlan,
  feedback1: null,
  feedback2: null,
  finalScore: null,
  timeRemaining: 0,
  isTimerRunning: false,
  submissionCount: 0,
  revealedPreferences: [],
  activityStep: 'selection',
};

export const useGameStore = create<GameState & GameActions>((set, get) => ({
  ...initialState,

  startNewGame: () => {
    const traveler = generateTraveler();
    const playerPlan = {
      ...initialPlayerPlan,
      seed: traveler.seed,
    };
    
    set({
      ...initialState,
      phase: 'briefing',
      traveler,
      playerPlan,
      revealedPreferences: [],
      activityStep: 'selection',
    });
  },

  setPhase: (phase) => set({ phase }),

  updatePlayerPlan: (updates) => {
    const currentPlan = get().playerPlan;
    set({ playerPlan: { ...currentPlan, ...updates } });
  },

  selectHotel: (hotel) => {
    get().updatePlayerPlan({ hotel });
  },

  setActivityStep: (step) => set({ activityStep: step }),

  toggleActivitySelection: (activity) => {
    const currentSelected = get().playerPlan.selectedActivities;
    const isSelected = currentSelected.some(a => a.id === activity.id);
    
    if (isSelected) {
      // Remove from selection and also remove from schedule
      const newSelected = currentSelected.filter(a => a.id !== activity.id);
      const newScheduled = get().playerPlan.scheduledActivities.filter(sa => sa.activity.id !== activity.id);
      get().updatePlayerPlan({ 
        selectedActivities: newSelected,
        scheduledActivities: newScheduled
      });
    } else {
      // Add to selection
      const newSelected = [...currentSelected, activity];
      get().updatePlayerPlan({ selectedActivities: newSelected });
    }
  },

  scheduleActivity: (activityId, day) => {
    const selectedActivity = get().playerPlan.selectedActivities.find(a => a.id === activityId);
    if (!selectedActivity) return;

    const currentScheduled = get().playerPlan.scheduledActivities;
    // Remove existing schedule for this activity
    const filteredScheduled = currentScheduled.filter(sa => sa.activity.id !== activityId);
    // Add new schedule
    const newScheduled = [...filteredScheduled, { activity: selectedActivity, day }];
    
    get().updatePlayerPlan({ scheduledActivities: newScheduled });
  },

  unscheduleActivity: (activityId) => {
    const currentScheduled = get().playerPlan.scheduledActivities;
    const newScheduled = currentScheduled.filter(sa => sa.activity.id !== activityId);
    get().updatePlayerPlan({ scheduledActivities: newScheduled });
  },

  clearActivitySchedule: () => {
    get().updatePlayerPlan({ scheduledActivities: [] });
  },

  submitPlan: () => {
    const { traveler, playerPlan, submissionCount, revealedPreferences } = get();
    
    if (!traveler) return;

    if (submissionCount === 0) {
      // First submission - get feedback
      const feedback = evaluateSubmission(traveler, playerPlan, revealedPreferences);
      const newRevealed = [...revealedPreferences, ...feedback.deltas.map(d => ({
        type: d.level,
        text: d.text,
        revealed: true
      } as any))];
      
      set({
        feedback1: feedback,
        submissionCount: 1,
        phase: 'feedback1',
        revealedPreferences: newRevealed,
      });
    } else if (submissionCount === 1) {
      // Second submission - get final feedback
      const feedback = evaluateSubmission(traveler, playerPlan, revealedPreferences);
      const newRevealed = [...revealedPreferences, ...feedback.deltas.map(d => ({
        type: d.level,
        text: d.text,
        revealed: true
      } as any))];
      
      set({
        feedback2: feedback,
        submissionCount: 2,
        phase: 'final',
        revealedPreferences: newRevealed,
      });
    } else {
      // Final lock - get score
      const finalScore = scoreFinalPlan(traveler, playerPlan);
      set({
        finalScore,
        phase: 'results',
        isTimerRunning: false,
      });
    }
  },

  startTimer: (minutes) => {
    set({
      timeRemaining: minutes * 60,
      isTimerRunning: true,
    });
  },

  pauseTimer: () => set({ isTimerRunning: false }),

  resumeTimer: () => set({ isTimerRunning: true }),

  tick: () => {
    const { timeRemaining, isTimerRunning } = get();
    if (isTimerRunning && timeRemaining > 0) {
      set({ timeRemaining: timeRemaining - 1 });
      if (timeRemaining === 1) {
        // Time's up - force final submission
        set({ isTimerRunning: false });
        get().submitPlan();
      }
    }
  },

  addAssumption: (assumption) => {
    const currentAssumptions = get().playerPlan.assumptions;
    get().updatePlayerPlan({ assumptions: [...currentAssumptions, assumption] });
  },

  removeAssumption: (index) => {
    const currentAssumptions = get().playerPlan.assumptions;
    const updatedAssumptions = currentAssumptions.filter((_, i) => i !== index);
    get().updatePlayerPlan({ assumptions: updatedAssumptions });
  },
}));