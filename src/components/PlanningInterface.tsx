'use client';

import { useState, useEffect } from 'react';
import { useGameStore } from '@/store/gameStore';
import { Timer } from './Timer';
import { TravelerCard } from './TravelerCard';
import { DestinationSelector } from './DestinationSelector';
import { HotelSelector } from './HotelSelector';
import { ActivityPlanner } from './ActivityPlanner';
import { BudgetMeter } from './BudgetMeter';
import { evaluatePlan, scorePlan } from '@/lib/judge';
import { PlayerPlan } from '@/types/game';

export function PlanningInterface() {
  const {
    traveler,
    playerPlan,
    currentStep,
    timeRemaining,
    isTimerRunning,
    updatePlayerPlan,
    submitPlan,
    setFeedback,
    setFinalScore,
    setTimerRunning,
    updateTimeRemaining
  } = useGameStore();

  const [assumptions, setAssumptions] = useState<string[]>([]);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (currentStep === 'planning' || currentStep === 'planning2') {
      setTimerRunning(true);
    }
  }, [currentStep, setTimerRunning]);

  if (!traveler) return null;

  const handleSubmit = () => {
    if (!playerPlan) return;

    const completePlan: PlayerPlan = {
      ...playerPlan,
      assumptions,
      notes
    };

    updatePlayerPlan(completePlan);

    if (currentStep === 'planning') {
      // First submission
      const feedback = evaluatePlan(traveler, completePlan, 1);
      setFeedback(feedback);
      submitPlan(1);
    } else if (currentStep === 'planning2') {
      // Second submission
      const feedback = evaluatePlan(traveler, completePlan, 2);
      setFeedback(feedback);
      submitPlan(2);
    } else {
      // Final submission
      const finalScore = scorePlan(traveler, completePlan);
      setFinalScore(finalScore);
      submitPlan(3);
    }
  };

  const handleTimeUp = () => {
    setTimerRunning(false);
    if (playerPlan) {
      handleSubmit();
    }
  };

  const canSubmit = playerPlan?.destination && playerPlan?.hotel && playerPlan?.activities && playerPlan.activities.length > 0;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b px-6 py-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Travel Planner</h1>
          <Timer
            initialTime={timeRemaining}
            isRunning={isTimerRunning}
            onTimeUp={handleTimeUp}
            onTimeUpdate={updateTimeRemaining}
          />
        </div>
      </div>

      <div className="flex gap-6 p-6">
        {/* Left Panel - Traveler Info */}
        <div className="w-80 flex-shrink-0">
          <TravelerCard persona={traveler.persona} trip={traveler.trip} />
        </div>

        {/* Center Panel - Planning Interface */}
        <div className="flex-1 space-y-6">
          {/* Destination Selection */}
          <div className="bg-white rounded-lg p-6 shadow-sm border">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Choose Destination</h2>
            <DestinationSelector
              selectedDestination={playerPlan?.destination}
              onDestinationSelect={(destination) => updatePlayerPlan({ destination })}
            />
          </div>

          {/* Hotel Selection */}
          {playerPlan?.destination && (
            <div className="bg-white rounded-lg p-6 shadow-sm border">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Select Hotel</h2>
              <HotelSelector
                city={playerPlan.destination.city}
                selectedHotel={playerPlan.hotel}
                onHotelSelect={(hotel) => updatePlayerPlan({ hotel })}
                tripRequirements={traveler.trip}
              />
            </div>
          )}

          {/* Activity Planning */}
          {playerPlan?.hotel && (
            <div className="bg-white rounded-lg p-6 shadow-sm border">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Plan Activities</h2>
              <ActivityPlanner
                activities={playerPlan.activities || []}
                timeSlots={playerPlan.timeSlots || {}}
                onActivitiesChange={(activities) => updatePlayerPlan({ activities })}
                onTimeSlotsChange={(timeSlots) => updatePlayerPlan({ timeSlots })}
                nights={traveler.trip.window.nights}
                city={playerPlan.destination.city}
              />
            </div>
          )}

          {/* Assumptions and Notes */}
          <div className="bg-white rounded-lg p-6 shadow-sm border">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Additional Notes</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Assumptions Made
                </label>
                <textarea
                  value={assumptions.join('\n')}
                  onChange={(e) => setAssumptions(e.target.value.split('\n').filter(line => line.trim()))}
                  placeholder="List any assumptions you made about the traveler's preferences..."
                  className="w-full h-20 p-3 border border-gray-300 rounded-lg resize-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Planning Notes
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Add any notes about your planning decisions..."
                  className="w-full h-20 p-3 border border-gray-300 rounded-lg resize-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Panel - Budget and Submit */}
        <div className="w-80 flex-shrink-0 space-y-6">
          <BudgetMeter
            budget={traveler.trip.budget_usd}
            hotelCost={playerPlan?.hotel?.price_total_usd || 0}
            activityCost={playerPlan?.activities?.reduce((sum, activity) => sum + activity.est_cost_usd, 0) || 0}
            restaurantCost={Object.values(playerPlan?.timeSlots || {}).flat().reduce((sum, slot) => 
              sum + (slot.restaurant?.avg_meal_cost || 0), 0
            )}
          />

          <div className="bg-white rounded-lg p-6 shadow-sm border">
            <button
              onClick={handleSubmit}
              disabled={!canSubmit}
              className={`w-full py-3 px-6 rounded-lg font-semibold transition-colors ${
                canSubmit
                  ? 'bg-blue-600 hover:bg-blue-700 text-white'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              {currentStep === 'planning' ? 'Submit First Plan' : 
               currentStep === 'planning2' ? 'Submit Final Plan' : 'Submit'}
            </button>
            
            {!canSubmit && (
              <p className="text-sm text-gray-500 mt-2 text-center">
                Please select a destination, hotel, and at least one activity
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
