'use client';

import { useGameStore } from '@/store/gameStore';
import { LandingPage } from './LandingPage';
import { PlanningInterface } from './PlanningInterface';
import { FeedbackModal } from './FeedbackModal';
import { ResultsScreen } from './ResultsScreen';

export function Game() {
  const {
    currentStep,
    feedback,
    finalScore,
    resetGame
  } = useGameStore();

  const handleFeedbackContinue = () => {
    // Clear the feedback to close the modal
    // The store will automatically transition to the next step
    useGameStore.getState().setFeedback(null);
  };

  const handlePlayAgain = () => {
    resetGame();
  };

  // Render different components based on game step
  switch (currentStep) {
    case 'brief':
      return <LandingPage />;
    
    case 'planning':
    case 'planning2':
      return <PlanningInterface />;
    
    case 'feedback1':
    case 'feedback2':
      return (
        <>
          <PlanningInterface />
          {feedback && (
            <FeedbackModal
              feedback={feedback}
              onContinue={handleFeedbackContinue}
            />
          )}
        </>
      );
    
    case 'results':
      return finalScore ? (
        <ResultsScreen
          score={finalScore}
          onPlayAgain={handlePlayAgain}
        />
      ) : (
        <div>Loading results...</div>
      );
    
    default:
      return <LandingPage />;
  }
}
