import { useGameStore } from '../store/gameStore';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { Trophy, RotateCcw, Star, TrendingUp, Calendar } from 'lucide-react';

export function ResultsScreen() {
  const { finalScore, startNewGame, traveler, playerPlan } = useGameStore();

  if (!finalScore || !traveler) return null;

  const ScoreBar = ({ label, score, outOf, notes }: any) => (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <span className="text-sm font-medium">{label}</span>
        <span className="text-sm">{score}/{outOf}</span>
      </div>
      <Progress value={(score / outOf) * 100} className="h-2" />
      <p className="text-xs text-gray-600">{notes}</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <Card className={`${finalScore.pass ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}`}>
          <CardHeader className="text-center">
            <div className="flex items-center justify-center gap-3 mb-4">
              {finalScore.pass ? (
                <Trophy className="w-8 h-8 text-yellow-500" />
              ) : (
                <TrendingUp className="w-8 h-8 text-red-500" />
              )}
              <div className="text-4xl font-bold">
                {finalScore.score_total}/100
              </div>
            </div>
            <CardTitle className={`text-2xl ${finalScore.pass ? 'text-green-800' : 'text-red-800'}`}>
              {finalScore.pass ? 'Success!' : 'Challenge Failed'}
            </CardTitle>
            <p className={`${finalScore.pass ? 'text-green-700' : 'text-red-700'}`}>
              {finalScore.explanation_short}
            </p>
          </CardHeader>
        </Card>

        {/* Score Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle>Score Breakdown</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <ScoreBar
              label="Budget Management"
              score={finalScore.rubric.budget.score}
              outOf={finalScore.rubric.budget.out_of}
              notes={finalScore.rubric.budget.notes}
            />
            <ScoreBar
              label="Hotel Selection"
              score={finalScore.rubric.hotel.score}
              outOf={finalScore.rubric.hotel.out_of}
              notes={finalScore.rubric.hotel.notes}
            />
            <ScoreBar
              label="Activities Alignment"
              score={finalScore.rubric.activities.score}
              outOf={finalScore.rubric.activities.out_of}
              notes={finalScore.rubric.activities.notes}
            />
            <ScoreBar
              label="Logistics & Planning"
              score={finalScore.rubric.logistics.score}
              outOf={finalScore.rubric.logistics.out_of}
              notes={finalScore.rubric.logistics.notes}
            />
            <ScoreBar
              label="Assumptions Quality"
              score={finalScore.rubric.assumptions.score}
              outOf={finalScore.rubric.assumptions.out_of}
              notes={finalScore.rubric.assumptions.notes}
            />
            <ScoreBar
              label="Presentation"
              score={finalScore.rubric.presentation.score}
              outOf={finalScore.rubric.presentation.out_of}
              notes={finalScore.rubric.presentation.notes}
            />
          </CardContent>
        </Card>

        {/* Detailed Explanation */}
        <Card>
          <CardHeader>
            <CardTitle>Detailed Analysis</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-700 leading-relaxed">
              {finalScore.explanation_long}
            </p>
          </CardContent>
        </Card>

        {/* Plan Summary */}
        <Card>
          <CardHeader>
            <CardTitle>Your Final Plan</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <h4 className="font-medium mb-2">Destination</h4>
                <p>{playerPlan.destination.city}, {playerPlan.destination.country}</p>
                <p className="text-sm text-gray-600">
                  {traveler.trip.window.nights} nights
                </p>
              </div>
              <div>
                <h4 className="font-medium mb-2">Hotel</h4>
                {playerPlan.hotel ? (
                  <div>
                    <p>{playerPlan.hotel.name}</p>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Star className="w-3 h-3" />
                      {playerPlan.hotel.stars} stars • ${playerPlan.hotel.price_per_night_usd}/night
                    </div>
                  </div>
                ) : (
                  <p className="text-gray-500">No hotel selected</p>
                )}
              </div>
            </div>

            <div>
              <h4 className="font-medium mb-2">Selected Activities ({playerPlan.selectedActivities.length})</h4>
              <div className="space-y-2">
                {playerPlan.selectedActivities.map((activity, index) => (
                  <div key={index} className="p-2 bg-gray-50 rounded text-sm">
                    <div className="flex justify-between items-start">
                      <span>{activity.title}</span>
                      <Badge variant="outline" className="text-xs">
                        ${activity.est_cost_usd}
                      </Badge>
                    </div>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {activity.tags.slice(0, 3).map((tag) => (
                        <Badge key={tag} variant="secondary" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {playerPlan.scheduledActivities.length > 0 && (
              <div>
                <h4 className="font-medium mb-2 flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  Day-by-Day Schedule ({playerPlan.scheduledActivities.length} scheduled)
                </h4>
                <div className="space-y-2">
                  {Array.from({ length: traveler.trip.window.nights }, (_, dayIndex) => {
                    const dayNumber = dayIndex + 1;
                    const dayActivities = playerPlan.scheduledActivities.filter(sa => sa.day === dayNumber);
                    
                    return (
                      <div key={dayNumber} className="p-2 bg-gray-50 rounded text-sm">
                        <span className="font-medium">Day {dayNumber}:</span>
                        {dayActivities.length > 0 ? (
                          <div className="ml-2 mt-1">
                            {dayActivities.map((sa, index) => (
                              <div key={index} className="text-gray-700">
                                • {sa.activity.title} (${sa.activity.est_cost_usd})
                              </div>
                            ))}
                          </div>
                        ) : (
                          <span className="ml-2 text-gray-500 italic">No activities planned</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {playerPlan.assumptions.length > 0 && (
              <div>
                <h4 className="font-medium mb-2">Your Assumptions</h4>
                <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
                  {playerPlan.assumptions.map((assumption, index) => (
                    <li key={index}>{assumption}</li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex justify-center gap-4">
          <Button onClick={startNewGame} size="lg">
            <RotateCcw className="w-4 h-4 mr-2" />
            Play Again
          </Button>
        </div>
      </div>
    </div>
  );
}