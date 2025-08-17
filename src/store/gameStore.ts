import { create } from 'zustand';
import { GameState, GameSettings, TravelerTruth, PlayerPlan, AIFeedback, AIScore } from '@/types/game';

interface GameStore extends GameState {
  // Actions
  startGame: (settings: GameSettings) => void;
  setTraveler: (traveler: TravelerTruth) => void;
  updatePlayerPlan: (plan: Partial<PlayerPlan>) => void;
  submitPlan: (submissionNumber: number) => void;
  setFeedback: (feedback: AIFeedback | null) => void;
  setFinalScore: (score: AIScore) => void;
  updateTimeRemaining: (time: number) => void;
  setTimerRunning: (running: boolean) => void;
  resetGame: () => void;
}

const initialState: GameState = {
  currentStep: 'brief',
  traveler: null,
  playerPlan: null,
  feedback: null,
  finalScore: null,
  timeRemaining: 300, // 5 minutes default
  isTimerRunning: false,
};

export const useGameStore = create<GameStore>((set, get) => ({
  ...initialState,

  startGame: (settings: GameSettings) => {
    set({
      currentStep: 'brief',
      timeRemaining: settings.timerMinutes * 60,
      isTimerRunning: false,
      traveler: null,
      playerPlan: null,
      feedback: null,
      finalScore: null,
    });
  },

  setTraveler: (traveler: TravelerTruth) => {
    set({ traveler, currentStep: 'planning' });
  },

  updatePlayerPlan: (plan: Partial<PlayerPlan>) => {
    const currentPlan = get().playerPlan;
    set({
      playerPlan: currentPlan ? { ...currentPlan, ...plan } : plan as PlayerPlan,
    });
  },

  submitPlan: (submissionNumber: number) => {
    if (submissionNumber === 1) {
      set({ currentStep: 'feedback1' });
    } else if (submissionNumber === 2) {
      set({ currentStep: 'feedback2' });
    } else {
      set({ currentStep: 'final' });
    }
  },

  setFeedback: (feedback: AIFeedback | null) => {
    const currentStep = get().currentStep;
    if (feedback === null) {
      // Clear feedback and transition to next step
      set({ 
        feedback: null,
        currentStep: currentStep === 'feedback1' ? 'planning2' : 'results'
      });
    } else {
      // Set feedback and transition to feedback step
      set({ 
        feedback,
        currentStep: currentStep === 'planning' ? 'feedback1' : 'feedback2'
      });
    }
  },

  setFinalScore: (score: AIScore) => {
    set({ finalScore: score, currentStep: 'results' });
  },

  updateTimeRemaining: (time: number) => {
    set({ timeRemaining: time });
  },

  setTimerRunning: (running: boolean) => {
    set({ isTimerRunning: running });
  },

  resetGame: () => {
    set(initialState);
  },
}));
