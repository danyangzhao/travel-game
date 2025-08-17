import { useGameStore } from '../store/gameStore';
import { TravelerBrief } from './TravelerBrief';
import { DestinationSelector } from './DestinationSelector';
import { HotelSelector } from './HotelSelector';
import { ActivitiesPlanner } from './ActivitiesPlanner';
import { BudgetTracker } from './BudgetTracker';
import { AssumptionsEditor } from './AssumptionsEditor';
import { Timer } from './Timer';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Send, Lock } from 'lucide-react';

export function GameLayout() {
  const { 
    phase, 
    submissionCount, 
    submitPlan, 
    playerPlan, 
    feedback1, 
    feedback2,
    traveler,
    activityStep
  } = useGameStore();

  const canSubmit = () => {
    return playerPlan.destination.city && 
           playerPlan.hotel &&
           playerPlan.selectedActivities.length > 0 &&
           playerPlan.scheduledActivities.length > 0;
  };

  const getSubmitButtonText = () => {
    if (submissionCount === 0) return 'Submit Plan #1';
    if (submissionCount === 1) return 'Submit Plan #2';
    return 'Final Lock';
  };

  const getSubmissionRequirements = () => {
    const requirements = [];
    if (!playerPlan.destination.city) requirements.push('Select destination');
    if (!playerPlan.hotel) requirements.push('Choose hotel');
    if (playerPlan.selectedActivities.length === 0) requirements.push('Select activities');
    if (playerPlan.scheduledActivities.length === 0) requirements.push('Schedule activities');
    return requirements;
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-2">Travel Planner Challenge</h1>
          <div className="flex items-center gap-4">
            <Badge variant="outline">
              Submission {submissionCount + 1} of 3
            </Badge>
            {traveler && (
              <Badge variant="secondary">
                Planning for {traveler.persona.name}
              </Badge>
            )}
            {activityStep === 'scheduling' && (
              <Badge variant="default">
                Step 2: Scheduling Activities
              </Badge>
            )}
          </div>
        </div>

        {/* Timer */}
        <div className="mb-6">
          <Timer />
        </div>

        <div className="grid grid-cols-12 gap-6">
          {/* Left Panel - Traveler Brief */}
          <div className="col-span-3 space-y-4">
            <TravelerBrief />
          </div>

          {/* Center Panel - Plan Builder */}
          <div className="col-span-6 space-y-4">
            <DestinationSelector />
            <HotelSelector />
            <ActivitiesPlanner />
            
            {/* Submit Button */}
            <Card>
              <CardContent className="pt-6">
                <Button 
                  onClick={submitPlan}
                  disabled={!canSubmit()}
                  className="w-full"
                  size="lg"
                >
                  {submissionCount < 2 ? (
                    <Send className="w-4 h-4 mr-2" />
                  ) : (
                    <Lock className="w-4 h-4 mr-2" />
                  )}
                  {getSubmitButtonText()}
                </Button>
                {!canSubmit() && (
                  <div className="mt-2 text-center">
                    <p className="text-sm text-gray-500 mb-2">Complete these steps to submit:</p>
                    <div className="flex flex-wrap justify-center gap-2">
                      {getSubmissionRequirements().map((req, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {req}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right Panel - Budget & Assumptions */}
          <div className="col-span-3 space-y-4">
            <BudgetTracker />
            <AssumptionsEditor />
          </div>
        </div>

        {/* Feedback Sections */}
        {feedback1 && (
          <div className="mt-6">
            <FeedbackCard feedback={feedback1} submissionNumber={1} />
          </div>
        )}

        {feedback2 && (
          <div className="mt-4">
            <FeedbackCard feedback={feedback2} submissionNumber={2} />
          </div>
        )}
      </div>
    </div>
  );
}

interface FeedbackCardProps {
  feedback: any;
  submissionNumber: number;
}

function FeedbackCard({ feedback, submissionNumber }: FeedbackCardProps) {
  return (
    <Card className="border-blue-200 bg-blue-50">
      <CardHeader>
        <CardTitle className="text-blue-800">
          Feedback from Submission #{submissionNumber}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {feedback.deltas.length > 0 && (
          <div>
            <h4 className="font-medium mb-2">New Information Revealed:</h4>
            <div className="space-y-1">
              {feedback.deltas.map((delta: any, index: number) => (
                <div key={index} className="flex items-center gap-2">
                  <Badge variant={delta.level === 'hard' ? 'destructive' : 'default'}>
                    {delta.level}
                  </Badge>
                  <span className="text-sm">{delta.text}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {feedback.hints.length > 0 && (
          <div>
            <h4 className="font-medium mb-2">Hints:</h4>
            <ul className="list-disc list-inside space-y-1 text-sm">
              {feedback.hints.map((hint: string, index: number) => (
                <li key={index} className="text-gray-700">{hint}</li>
              ))}
            </ul>
          </div>
        )}

        {feedback.nits.length > 0 && (
          <div>
            <h4 className="font-medium mb-2 text-orange-700">Areas to Consider:</h4>
            <ul className="list-disc list-inside space-y-1 text-sm">
              {feedback.nits.map((nit: string, index: number) => (
                <li key={index} className="text-orange-700">{nit}</li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}