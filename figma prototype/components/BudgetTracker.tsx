import { useGameStore } from '../store/gameStore';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Progress } from './ui/progress';
import { DollarSign, AlertTriangle, CheckCircle } from 'lucide-react';
import { Badge } from './ui/badge';

export function BudgetTracker() {
  const { playerPlan, traveler } = useGameStore();

  if (!traveler) return null;

  const budget = traveler.trip.budget_usd;
  const nights = traveler.trip.window.nights;
  
  const hotelCost = playerPlan.hotel ? playerPlan.hotel.price_per_night_usd * nights : 0;
  const activitiesCost = playerPlan.selectedActivities.reduce((sum, activity) => sum + activity.est_cost_usd, 0);
  const totalSpent = hotelCost + activitiesCost;
  const remaining = budget - totalSpent;
  const usagePercentage = (totalSpent / budget) * 100;

  const getBudgetStatus = () => {
    if (usagePercentage > 100) return { status: 'over', color: 'text-red-600', icon: AlertTriangle };
    if (usagePercentage > 90) return { status: 'warning', color: 'text-yellow-600', icon: AlertTriangle };
    if (usagePercentage > 70) return { status: 'good', color: 'text-green-600', icon: CheckCircle };
    return { status: 'under', color: 'text-blue-600', icon: CheckCircle };
  };

  const budgetStatus = getBudgetStatus();
  const StatusIcon = budgetStatus.icon;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <DollarSign className="w-5 h-5" />
          Budget Tracker
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-sm">Total Budget</span>
          <span className="font-medium">${budget.toLocaleString()}</span>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-sm">Current Spending</span>
            <div className="flex items-center gap-2">
              <StatusIcon className={`w-4 h-4 ${budgetStatus.color}`} />
              <span className={`font-medium ${budgetStatus.color}`}>
                ${totalSpent.toLocaleString()}
              </span>
            </div>
          </div>
          
          <Progress 
            value={Math.min(usagePercentage, 100)} 
            className="h-2"
          />
          
          <div className="flex justify-between items-center text-sm text-gray-600">
            <span>{usagePercentage.toFixed(1)}% used</span>
            <span>
              {remaining >= 0 ? (
                <>Remaining: ${remaining.toLocaleString()}</>
              ) : (
                <span className="text-red-600">Over by: ${Math.abs(remaining).toLocaleString()}</span>
              )}
            </span>
          </div>
        </div>

        <div className="space-y-2 pt-2 border-t">
          <h4 className="font-medium text-sm">Breakdown</h4>
          
          {playerPlan.hotel ? (
            <div className="flex justify-between items-center text-sm">
              <span>Hotel ({nights} nights)</span>
              <span>${hotelCost.toLocaleString()}</span>
            </div>
          ) : (
            <div className="flex justify-between items-center text-sm text-gray-500">
              <span>Hotel</span>
              <span>Not selected</span>
            </div>
          )}
          
          <div className="flex justify-between items-center text-sm">
            <span>Activities ({playerPlan.selectedActivities.length})</span>
            <span>${activitiesCost.toLocaleString()}</span>
          </div>
        </div>

        <div className="pt-2 border-t">
          <Badge 
            variant={
              budgetStatus.status === 'over' ? 'destructive' :
              budgetStatus.status === 'warning' ? 'secondary' :
              'default'
            }
            className="w-full justify-center"
          >
            {budgetStatus.status === 'over' && 'Over Budget!'}
            {budgetStatus.status === 'warning' && 'Budget Warning'}
            {budgetStatus.status === 'good' && 'Good Budget Usage'}
            {budgetStatus.status === 'under' && 'Room for More'}
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
}