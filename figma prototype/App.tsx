import { useGameStore } from './store/gameStore';
import { LandingPage } from './components/LandingPage';
import { GameLayout } from './components/GameLayout';
import { ResultsScreen } from './components/ResultsScreen';
import { Toaster } from './components/ui/sonner';

export default function App() {
  const { phase } = useGameStore();

  const renderCurrentPhase = () => {
    switch (phase) {
      case 'landing':
        return <LandingPage />;
      case 'briefing':
      case 'building':
      case 'feedback1':
      case 'building2':
      case 'final':
        return <GameLayout />;
      case 'results':
        return <ResultsScreen />;
      default:
        return <LandingPage />;
    }
  };

  return (
    <div className="min-h-screen">
      {renderCurrentPhase()}
      <Toaster />
    </div>
  );
}