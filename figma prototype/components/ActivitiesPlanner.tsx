import { useGameStore } from '../store/gameStore';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Checkbox } from './ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Calendar, Check, ArrowRight, ArrowLeft, DollarSign } from 'lucide-react';
import { ACTIVITY_TEMPLATES, getActivitiesByCategory } from '../data/activities';
import { Activity } from '../types/game';

export function ActivitiesPlanner() {
  const { 
    playerPlan, 
    traveler,
    activityStep, 
    setActivityStep,
    toggleActivitySelection,
    scheduleActivity,
    unscheduleActivity,
    clearActivitySchedule
  } = useGameStore();

  const activities = getActivitiesByCategory('activity');
  const restaurants = getActivitiesByCategory('restaurant');
  const nights = traveler?.trip.window.nights || 4;
  const maxDays = nights;

  const totalActivityCost = playerPlan.selectedActivities.reduce((sum, activity) => sum + activity.est_cost_usd, 0);
  const scheduledCount = playerPlan.scheduledActivities.length;
  const selectedCount = playerPlan.selectedActivities.length;

  const canProceedToScheduling = playerPlan.selectedActivities.length > 0;
  const canSubmit = playerPlan.scheduledActivities.length > 0;

  if (activityStep === 'selection') {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Select Activities & Restaurants
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex justify-between items-center">
            <div className="text-sm text-gray-600">
              Step 1 of 2: Choose what you want to do
            </div>
            <div className="flex items-center gap-2 text-sm">
              <DollarSign className="w-3 h-3" />
              Selected total: ${totalActivityCost.toLocaleString()}
            </div>
          </div>

          <Tabs defaultValue="activities" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="activities">Activities ({selectedCount})</TabsTrigger>
              <TabsTrigger value="restaurants">Restaurants</TabsTrigger>
            </TabsList>
            
            <TabsContent value="activities" className="space-y-3">
              <ActivitySelectionList
                items={activities}
                selectedItems={playerPlan.selectedActivities}
                onToggle={toggleActivitySelection}
              />
            </TabsContent>
            
            <TabsContent value="restaurants" className="space-y-3">
              <ActivitySelectionList
                items={restaurants}
                selectedItems={playerPlan.selectedActivities}
                onToggle={toggleActivitySelection}
              />
            </TabsContent>
          </Tabs>

          <div className="pt-4 border-t">
            <Button 
              onClick={() => setActivityStep('scheduling')} 
              className="w-full"
              disabled={!canProceedToScheduling}
            >
              <ArrowRight className="w-4 h-4 mr-2" />
              Proceed to Schedule ({selectedCount} selected)
            </Button>
            {!canProceedToScheduling && (
              <p className="text-sm text-gray-500 mt-2 text-center">
                Select at least one activity to proceed
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="w-5 h-5" />
          Schedule Your Activities
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex justify-between items-center">
          <div className="text-sm text-gray-600">
            Step 2 of 2: Assign to specific days ({scheduledCount}/{selectedCount} scheduled)
          </div>
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => setActivityStep('selection')}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Selection
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-4">
          {Array.from({ length: maxDays }, (_, dayIndex) => {
            const dayNumber = dayIndex + 1;
            const dayActivities = playerPlan.scheduledActivities.filter(sa => sa.day === dayNumber);
            
            return (
              <DayScheduler
                key={dayNumber}
                day={dayNumber}
                scheduledActivities={dayActivities}
                availableActivities={playerPlan.selectedActivities}
                onSchedule={(activityId) => scheduleActivity(activityId, dayNumber)}
                onUnschedule={unscheduleActivity}
              />
            );
          })}
        </div>

        <UnscheduledActivities
          selectedActivities={playerPlan.selectedActivities}
          scheduledActivities={playerPlan.scheduledActivities}
        />

        <div className="pt-4 border-t space-y-2">
          {playerPlan.scheduledActivities.length > 0 && (
            <Button 
              variant="outline" 
              onClick={clearActivitySchedule}
              className="w-full"
            >
              Clear All Schedules
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

interface ActivitySelectionListProps {
  items: any[];
  selectedItems: Activity[];
  onToggle: (activity: Activity) => void;
}

function ActivitySelectionList({ items, selectedItems, onToggle }: ActivitySelectionListProps) {
  return (
    <div className="space-y-2 max-h-64 overflow-y-auto">
      {items.map((template) => {
        const activity: Activity = {
          id: template.id,
          title: template.title,
          tags: template.tags,
          est_cost_usd: template.base_cost_usd,
        };
        
        const isSelected = selectedItems.some(a => a.id === activity.id);
        
        return (
          <div key={template.id} className="flex items-start space-x-3 p-3 border rounded-lg hover:bg-gray-50">
            <Checkbox
              id={template.id}
              checked={isSelected}
              onCheckedChange={() => onToggle(activity)}
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1">
                <label htmlFor={template.id} className="font-medium text-sm cursor-pointer">
                  {template.title}
                </label>
                <Badge variant="outline" className="text-xs">
                  ${template.base_cost_usd}
                </Badge>
              </div>
              <p className="text-xs text-gray-600 mb-2">{template.description}</p>
              <div className="flex flex-wrap gap-1">
                {template.tags.map((tag: string) => (
                  <Badge key={tag} variant="secondary" className="text-xs">
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

interface DaySchedulerProps {
  day: number;
  scheduledActivities: any[];
  availableActivities: Activity[];
  onSchedule: (activityId: string) => void;
  onUnschedule: (activityId: string) => void;
}

function DayScheduler({ day, scheduledActivities, availableActivities, onSchedule, onUnschedule }: DaySchedulerProps) {
  const unscheduledActivities = availableActivities.filter(
    activity => !scheduledActivities.some(sa => sa.activity.id === activity.id)
  );

  return (
    <div className="p-3 border rounded-lg bg-gray-50">
      <h4 className="font-medium mb-3">Day {day}</h4>
      
      {scheduledActivities.length > 0 && (
        <div className="space-y-2 mb-3">
          {scheduledActivities.map((sa, index) => (
            <div key={index} className="flex items-center justify-between p-2 bg-white border rounded">
              <div className="flex-1">
                <span className="font-medium text-sm">{sa.activity.title}</span>
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant="outline" className="text-xs">
                    ${sa.activity.est_cost_usd}
                  </Badge>
                  <div className="flex flex-wrap gap-1">
                    {sa.activity.tags.slice(0, 2).map((tag: string) => (
                      <Badge key={tag} variant="secondary" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onUnschedule(sa.activity.id)}
                className="text-red-600 hover:text-red-800 ml-2"
              >
                Remove
              </Button>
            </div>
          ))}
        </div>
      )}

      {unscheduledActivities.length > 0 ? (
        <div>
          <label className="text-sm font-medium mb-2 block">Add Activity:</label>
          <Select onValueChange={onSchedule}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Choose an activity..." />
            </SelectTrigger>
            <SelectContent>
              {unscheduledActivities.map((activity) => (
                <SelectItem key={activity.id} value={activity.id}>
                  {activity.title} (${activity.est_cost_usd})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      ) : scheduledActivities.length === 0 ? (
        <p className="text-sm text-gray-500 italic">No activities planned</p>
      ) : (
        <p className="text-sm text-gray-500 italic">All selected activities are scheduled</p>
      )}
    </div>
  );
}

interface UnscheduledActivitiesProps {
  selectedActivities: Activity[];
  scheduledActivities: any[];
}

function UnscheduledActivities({ selectedActivities, scheduledActivities }: UnscheduledActivitiesProps) {
  const unscheduled = selectedActivities.filter(
    activity => !scheduledActivities.some(sa => sa.activity.id === activity.id)
  );

  if (unscheduled.length === 0) return null;

  return (
    <div className="p-3 border border-orange-200 bg-orange-50 rounded-lg">
      <h4 className="font-medium mb-2 text-orange-800">Unscheduled Activities ({unscheduled.length})</h4>
      <div className="space-y-1">
        {unscheduled.map((activity) => (
          <div key={activity.id} className="text-sm text-orange-700">
            {activity.title} (${activity.est_cost_usd})
          </div>
        ))}
      </div>
      <p className="text-xs text-orange-600 mt-2">
        These activities are selected but not scheduled to any day yet.
      </p>
    </div>
  );
}