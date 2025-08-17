interface BudgetMeterProps {
  budget: number;
  hotelCost: number;
  activityCost: number;
  restaurantCost: number;
}

export function BudgetMeter({ budget, hotelCost, activityCost, restaurantCost }: BudgetMeterProps) {
  const totalSpent = hotelCost + activityCost + restaurantCost;
  const percentage = (totalSpent / budget) * 100;
  const remaining = budget - totalSpent;

  const getStatusColor = () => {
    if (percentage > 100) return 'text-red-600';
    if (percentage > 80) return 'text-yellow-600';
    return 'text-green-600';
  };

  const getProgressColor = () => {
    if (percentage > 100) return 'bg-red-500';
    if (percentage > 80) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  return (
    <div className="bg-white rounded-lg p-6 shadow-sm border">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Budget Tracker</h3>
      
      <div className="space-y-4">
        {/* Progress Bar */}
        <div>
          <div className="flex justify-between text-sm mb-2">
            <span className="text-gray-600">Spent</span>
            <span className={`font-medium ${getStatusColor()}`}>
              ${totalSpent.toLocaleString()} / ${budget.toLocaleString()}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div
              className={`h-3 rounded-full transition-all duration-300 ${getProgressColor()}`}
              style={{ width: `${Math.min(percentage, 100)}%` }}
            />
          </div>
        </div>

        {/* Breakdown */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Hotel</span>
            <span className="font-medium">${hotelCost.toLocaleString()}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Activities</span>
            <span className="font-medium">${activityCost.toLocaleString()}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Restaurants</span>
            <span className="font-medium">${restaurantCost.toLocaleString()}</span>
          </div>
          <div className="border-t pt-2">
            <div className="flex justify-between text-sm font-medium">
              <span className="text-gray-600">Remaining</span>
              <span className={remaining >= 0 ? 'text-green-600' : 'text-red-600'}>
                ${remaining.toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        {/* Status Message */}
        <div className={`text-sm font-medium ${getStatusColor()}`}>
          {percentage > 100 ? (
            <span>⚠️ Over budget by ${Math.abs(remaining).toLocaleString()}</span>
          ) : percentage > 80 ? (
            <span>⚠️ Close to budget limit</span>
          ) : (
            <span>✅ Within budget</span>
          )}
        </div>
      </div>
    </div>
  );
}
