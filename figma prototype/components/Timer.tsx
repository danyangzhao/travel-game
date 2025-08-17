import { useEffect } from 'react';
import { useGameStore } from '../store/gameStore';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Pause, Play } from 'lucide-react';

export function Timer() {
  const { timeRemaining, isTimerRunning, pauseTimer, resumeTimer, tick } = useGameStore();

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isTimerRunning && timeRemaining > 0) {
      interval = setInterval(tick, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isTimerRunning, timeRemaining, tick]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getTimerColor = () => {
    if (timeRemaining <= 60) return 'text-red-600';
    if (timeRemaining <= 180) return 'text-yellow-600';
    return 'text-green-600';
  };

  return (
    <Card className="p-4 bg-gray-50">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={`text-2xl font-mono ${getTimerColor()}`}>
            {formatTime(timeRemaining)}
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={isTimerRunning ? pauseTimer : resumeTimer}
            disabled={timeRemaining === 0}
          >
            {isTimerRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </Button>
        </div>
        <div className="text-sm text-gray-600">
          {timeRemaining === 0 ? 'Time\'s up!' : 'Time remaining'}
        </div>
      </div>
    </Card>
  );
}