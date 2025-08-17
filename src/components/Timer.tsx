'use client';

import { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';

interface TimerProps {
  initialTime: number; // in seconds
  isRunning: boolean;
  onTimeUp: () => void;
  onTimeUpdate: (time: number) => void;
}

export function Timer({ initialTime, isRunning, onTimeUp, onTimeUpdate }: TimerProps) {
  const [timeLeft, setTimeLeft] = useState(initialTime);

  useEffect(() => {
    setTimeLeft(initialTime);
  }, [initialTime]);

  useEffect(() => {
    if (!isRunning || timeLeft <= 0) return;

    const interval = setInterval(() => {
      setTimeLeft(prev => {
        const newTime = prev - 1;
        
        if (newTime <= 0) {
          onTimeUp();
          return 0;
        }
        
        return newTime;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning, timeLeft, onTimeUp]);

  // Separate effect for time updates to avoid calling during render
  useEffect(() => {
    onTimeUpdate(timeLeft);
  }, [timeLeft, onTimeUpdate]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getTimeColor = () => {
    if (timeLeft <= 60) return 'text-red-600';
    if (timeLeft <= 120) return 'text-yellow-600';
    return 'text-gray-700';
  };

  return (
    <div className="flex items-center gap-2 bg-white rounded-lg px-4 py-2 shadow-sm border">
      <Clock className="w-5 h-5 text-gray-600" />
      <span className={`text-lg font-mono font-bold ${getTimeColor()}`}>
        {formatTime(timeLeft)}
      </span>
    </div>
  );
}
