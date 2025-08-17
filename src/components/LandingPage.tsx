'use client';

import { useState } from 'react';
import { useGameStore } from '@/store/gameStore';
import { generateTraveler } from '@/lib/travelerGenerator';
import { GameSettings } from '@/types/game';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Clock, Target, Brain, Trophy, Play } from 'lucide-react';

export function LandingPage() {
  const [settings, setSettings] = useState<GameSettings>({
    timerMinutes: 5,
    mode: 'practice'
  });

  const startGame = useGameStore(state => state.startGame);
  const setTraveler = useGameStore(state => state.setTraveler);

  const handleStartGame = () => {
    startGame(settings);
    const today = new Date().toISOString().split('T')[0];
    const seed = `${today}-DC-001`;
    const traveler = generateTraveler(seed);
    setTraveler(traveler);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Travel Planner Challenge
          </h1>
          <p className="text-xl text-gray-600 mb-6">
            Race against time to create the perfect trip for an eccentric traveler
          </p>
          <Button onClick={handleStartGame} size="lg" className="text-lg px-8 py-3">
            <Play className="w-5 h-5 mr-2" />
            Start {settings.timerMinutes}-Minute Challenge
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="w-5 h-5 text-blue-600" />
                How It Works
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-start gap-3">
                <Badge variant="outline" className="mt-0.5">1</Badge>
                <p className="text-sm">Meet your traveler and learn their initial preferences</p>
              </div>
              <div className="flex items-start gap-3">
                <Badge variant="outline" className="mt-0.5">2</Badge>
                <p className="text-sm">Plan their perfect trip: destination, hotel, and activities</p>
              </div>
              <div className="flex items-start gap-3">
                <Badge variant="outline" className="mt-0.5">3</Badge>
                <p className="text-sm">Submit for feedback and discover hidden preferences</p>
              </div>
              <div className="flex items-start gap-3">
                <Badge variant="outline" className="mt-0.5">4</Badge>
                <p className="text-sm">Refine your plan and submit for final scoring</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="w-5 h-5 text-purple-600" />
                Game Features
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-2 text-sm">
                <Clock className="w-4 h-4 text-blue-500" />
                {settings.timerMinutes}-minute time limit with pausable timer
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Target className="w-4 h-4 text-green-500" />
                Hidden preferences revealed through feedback
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Trophy className="w-4 h-4 text-yellow-500" />
                Score 80+ points to win the challenge
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Brain className="w-4 h-4 text-purple-500" />
                AI judge evaluates your planning decisions
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Game Settings</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Game Mode
                </label>
                <div className="grid grid-cols-2 gap-4">
                  <Button
                    variant={settings.mode === 'practice' ? 'default' : 'outline'}
                    onClick={() => setSettings(prev => ({ ...prev, mode: 'practice' }))}
                  >
                    Practice Mode
                  </Button>
                  <Button
                    variant={settings.mode === 'challenge' ? 'default' : 'outline'}
                    onClick={() => setSettings(prev => ({ ...prev, mode: 'challenge' }))}
                  >
                    Challenge Mode
                  </Button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Time Limit
                </label>
                <div className="grid grid-cols-3 gap-4">
                  {[3, 5, 8].map(minutes => (
                    <Button
                      key={minutes}
                      variant={settings.timerMinutes === minutes ? 'default' : 'outline'}
                      onClick={() => setSettings(prev => ({ ...prev, timerMinutes: minutes as 3 | 5 | 8 }))}
                    >
                      {minutes} minutes
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
          <CardContent className="pt-6">
            <div className="text-center">
              <h3 className="font-bold mb-2">Ready for the Challenge?</h3>
              <p className="text-gray-600 mb-4">
                Test your travel planning skills against our AI judge. Can you create a plan that scores 80+ points?
              </p>
              <Button onClick={handleStartGame} size="lg" variant="default">
                <Play className="w-5 h-5 mr-2" />
                Accept Challenge
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
