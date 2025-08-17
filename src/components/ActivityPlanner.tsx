'use client';

import { useState } from 'react';
import activitiesData from '@/data/activities.json';
import restaurantsData from '@/data/restaurants.json';
import { Activity, Restaurant, TimeSlot } from '@/types/game';
import { Plus, X, GripVertical, Clock, Utensils } from 'lucide-react';

interface ActivityPlannerProps {
  activities: Array<{
    day: number;
    title: string;
    tags: string[];
    est_cost_usd: number;
  }>;
  timeSlots: {
    [day: number]: TimeSlot[];
  };
  onActivitiesChange: (activities: Array<{
    day: number;
    title: string;
    tags: string[];
    est_cost_usd: number;
  }>) => void;
  onTimeSlotsChange: (timeSlots: { [day: number]: TimeSlot[] }) => void;
  nights: number;
  city: string;
}

export function ActivityPlanner({ 
  activities, 
  timeSlots, 
  onActivitiesChange, 
  onTimeSlotsChange, 
  nights, 
  city 
}: ActivityPlannerProps) {
  const [showActivitySelector, setShowActivitySelector] = useState(false);
  const [showRestaurantSelector, setShowRestaurantSelector] = useState(false);
  const [selectedDay, setSelectedDay] = useState(1);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<TimeSlot | null>(null);
  type DragItem = TimeSlot & { day?: number };
  const [dragItem, setDragItem] = useState<DragItem | null>(null);

  const cityRestaurants = restaurantsData[city as keyof typeof restaurantsData] || [];

  const generateTimeSlots = (): TimeSlot[] => {
    const slots: TimeSlot[] = [];
    for (let hour = 8; hour <= 22; hour++) {
      slots.push({
        hour,
        time: `${hour}:00`,
      });
    }
    return slots;
  };

  const addActivity = (activity: Activity, day: number, timeSlot: TimeSlot) => {
    const newActivity = {
      day,
      title: activity.title,
      tags: activity.tags,
      est_cost_usd: activity.est_cost_usd
    };
    
    onActivitiesChange([...activities, newActivity]);

    // Update time slots
    const updatedTimeSlots = { ...timeSlots };
    if (!updatedTimeSlots[day]) {
      updatedTimeSlots[day] = generateTimeSlots();
    }

    const slotIndex = updatedTimeSlots[day].findIndex(slot => slot.hour === timeSlot.hour);
    if (slotIndex !== -1) {
      updatedTimeSlots[day][slotIndex] = {
        ...timeSlot,
        activity: {
          id: activity.id,
          title: activity.title,
          duration_hours: activity.duration_hours,
          est_cost_usd: activity.est_cost_usd,
          tags: activity.tags
        }
      };
    }

    onTimeSlotsChange(updatedTimeSlots);
    setShowActivitySelector(false);
  };

  const addRestaurant = (restaurant: Restaurant, day: number, timeSlot: TimeSlot) => {
    const updatedTimeSlots = { ...timeSlots };
    if (!updatedTimeSlots[day]) {
      updatedTimeSlots[day] = generateTimeSlots();
    }

    const slotIndex = updatedTimeSlots[day].findIndex(slot => slot.hour === timeSlot.hour);
    if (slotIndex !== -1) {
      updatedTimeSlots[day][slotIndex] = {
        ...timeSlot,
        restaurant: {
          id: restaurant.id,
          name: restaurant.name,
          cuisine: restaurant.cuisine,
          avg_meal_cost: restaurant.avg_meal_cost
        }
      };
    }

    onTimeSlotsChange(updatedTimeSlots);
    setShowRestaurantSelector(false);
  };

  const removeFromTimeSlot = (day: number, hour: number) => {
    const updatedTimeSlots = { ...timeSlots };
    if (updatedTimeSlots[day]) {
      const slotIndex = updatedTimeSlots[day].findIndex(slot => slot.hour === hour);
      if (slotIndex !== -1) {
        updatedTimeSlots[day][slotIndex] = {
          hour,
          time: `${hour}:00`
        };
      }
    }
    onTimeSlotsChange(updatedTimeSlots);
  };

  const handleDragStart = (e: React.DragEvent, item: DragItem) => {
    setDragItem(item);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, targetDay: number, targetHour: number) => {
    e.preventDefault();
    if (dragItem) {
      // Handle moving activities between time slots
      const updatedTimeSlots = { ...timeSlots };
      
      // Remove from original slot
      if (dragItem.day && dragItem.hour) {
        const originalDay = updatedTimeSlots[dragItem.day];
        if (originalDay) {
          const originalSlotIndex = originalDay.findIndex(slot => slot.hour === dragItem.hour);
          if (originalSlotIndex !== -1) {
            originalDay[originalSlotIndex] = {
              hour: dragItem.hour,
              time: `${dragItem.hour}:00`
            };
          }
        }
      }

      // Add to target slot
      if (!updatedTimeSlots[targetDay]) {
        updatedTimeSlots[targetDay] = generateTimeSlots();
      }

      const targetSlotIndex = updatedTimeSlots[targetDay].findIndex(slot => slot.hour === targetHour);
      if (targetSlotIndex !== -1) {
        updatedTimeSlots[targetDay][targetSlotIndex] = {
          hour: targetHour,
          time: `${targetHour}:00`,
          activity: dragItem.activity,
          restaurant: dragItem.restaurant
        };
      }

      onTimeSlotsChange(updatedTimeSlots);
      setDragItem(null);
    }
  };

  const getTotalCost = () => {
    return activities.reduce((sum, activity) => sum + activity.est_cost_usd, 0);
  };

  const getDayCost = (day: number) => {
    const dayActivities = activities.filter(activity => activity.day === day);
    const dayRestaurants = timeSlots[day]?.filter(slot => slot.restaurant) || [];
    
    const activityCost = dayActivities.reduce((sum, activity) => sum + activity.est_cost_usd, 0);
    const restaurantCost = dayRestaurants.reduce((sum, slot) => sum + (slot.restaurant?.avg_meal_cost || 0), 0);
    
    return activityCost + restaurantCost;
  };

  return (
    <div className="space-y-6">
      {/* Activity Selector Modal */}
      {showActivitySelector && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[80vh] overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold text-gray-900">
                  Add Activity for Day {selectedDay} at {selectedTimeSlot?.time}
                </h3>
                <button
                  onClick={() => setShowActivitySelector(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>
            
            <div className="p-6 overflow-y-auto max-h-[60vh]">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {activitiesData.map((activity) => (
                  <button
                    key={activity.id}
                    onClick={() => selectedTimeSlot && addActivity(activity as Activity, selectedDay, selectedTimeSlot)}
                    className="p-4 border border-gray-200 rounded-lg text-left hover:bg-blue-50 hover:border-blue-300 transition-colors"
                  >
                    <div className="font-medium text-gray-900 mb-2">{activity.title}</div>
                    <div className="text-sm text-gray-600 mb-3">{activity.description}</div>
                    <div className="flex items-center justify-between">
                      <div className="flex flex-wrap gap-1">
                        {activity.tags.slice(0, 3).map((tag, index) => (
                          <span
                            key={index}
                            className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                      <div className="text-sm font-medium text-gray-900">
                        ${activity.est_cost_usd}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Restaurant Selector Modal */}
      {showRestaurantSelector && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[80vh] overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold text-gray-900">
                  Add Restaurant for Day {selectedDay} at {selectedTimeSlot?.time}
                </h3>
                <button
                  onClick={() => setShowRestaurantSelector(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>
            
            <div className="p-6 overflow-y-auto max-h-[60vh]">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {cityRestaurants.map((restaurant) => (
                  <button
                    key={restaurant.id}
                    onClick={() => selectedTimeSlot && addRestaurant(restaurant, selectedDay, selectedTimeSlot)}
                    className="p-4 border border-gray-200 rounded-lg text-left hover:bg-green-50 hover:border-green-300 transition-colors"
                  >
                    <div className="font-medium text-gray-900 mb-2">{restaurant.name}</div>
                    <div className="text-sm text-gray-600 mb-3">{restaurant.description}</div>
                    <div className="flex items-center justify-between">
                      <div className="flex flex-wrap gap-1">
                        <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                          {restaurant.cuisine}
                        </span>
                        <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded-full">
                          {restaurant.price_range}
                        </span>
                      </div>
                      <div className="text-sm font-medium text-gray-900">
                        ${restaurant.avg_meal_cost}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Day-by-day Itinerary with Time Slots */}
      <div className="space-y-4">
        {Array.from({ length: nights }, (_, i) => i + 1).map((day) => {
          const dayTimeSlots = timeSlots[day] || generateTimeSlots();
          const dayCost = getDayCost(day);
          
          return (
            <div key={day} className="border border-gray-200 rounded-lg">
              <div className="bg-gray-50 px-4 py-3 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <h3 className="font-medium text-gray-900">Day {day}</h3>
                  <div className="flex items-center gap-4">
                    <span className="text-sm text-gray-600">
                      ${dayCost} total
                    </span>
                    <button
                      onClick={() => {
                        setSelectedDay(day);
                        setSelectedTimeSlot(dayTimeSlots[0]);
                        setShowActivitySelector(true);
                      }}
                      className="flex items-center gap-1 px-3 py-1 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                      Add Activity
                    </button>
                    <button
                      onClick={() => {
                        setSelectedDay(day);
                        setSelectedTimeSlot(dayTimeSlots[0]);
                        setShowRestaurantSelector(true);
                      }}
                      className="flex items-center gap-1 px-3 py-1 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 transition-colors"
                    >
                      <Utensils className="w-4 h-4" />
                      Add Restaurant
                    </button>
                  </div>
                </div>
              </div>
              
              <div className="p-4">
                <div className="grid grid-cols-1 gap-2">
                  {dayTimeSlots.map((timeSlot) => (
                    <div
                      key={timeSlot.hour}
                      className={`p-3 border rounded-lg transition-colors ${
                        timeSlot.activity || timeSlot.restaurant
                          ? 'bg-blue-50 border-blue-200'
                          : 'bg-gray-50 border-gray-200'
                      }`}
                      draggable={!!(timeSlot.activity || timeSlot.restaurant)}
                      onDragStart={(e) => handleDragStart(e, { ...timeSlot, day })}
                      onDragOver={handleDragOver}
                      onDrop={(e) => handleDrop(e, day, timeSlot.hour)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4 text-gray-500" />
                            <span className="font-medium text-gray-900">{timeSlot.time}</span>
                          </div>
                          
                          {timeSlot.activity && (
                            <div className="flex items-center gap-2">
                              <GripVertical className="w-4 h-4 text-gray-400" />
                              <div>
                                <div className="font-medium text-gray-900">{timeSlot.activity.title}</div>
                                <div className="flex items-center gap-2 mt-1">
                                  <div className="flex flex-wrap gap-1">
                                    {timeSlot.activity.tags.slice(0, 2).map((tag, tagIndex) => (
                                      <span
                                        key={tagIndex}
                                        className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full"
                                      >
                                        {tag}
                                      </span>
                                    ))}
                                  </div>
                                  <span className="text-sm font-medium text-gray-900">
                                    ${timeSlot.activity.est_cost_usd}
                                  </span>
                                </div>
                              </div>
                            </div>
                          )}
                          
                          {timeSlot.restaurant && (
                            <div className="flex items-center gap-2">
                              <Utensils className="w-4 h-4 text-gray-400" />
                              <div>
                                <div className="font-medium text-gray-900">{timeSlot.restaurant.name}</div>
                                <div className="flex items-center gap-2 mt-1">
                                  <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                                    {timeSlot.restaurant.cuisine}
                                  </span>
                                  <span className="text-sm font-medium text-gray-900">
                                    ${timeSlot.restaurant.avg_meal_cost}
                                  </span>
                                </div>
                              </div>
                            </div>
                          )}
                          
                          {!timeSlot.activity && !timeSlot.restaurant && (
                            <div className="text-gray-500 text-sm">Empty time slot</div>
                          )}
                        </div>
                        
                        {(timeSlot.activity || timeSlot.restaurant) && (
                          <button
                            onClick={() => removeFromTimeSlot(day, timeSlot.hour)}
                            className="text-gray-400 hover:text-red-500 transition-colors"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Summary */}
      <div className="bg-blue-50 rounded-lg p-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="font-medium text-gray-900">
              Total Activities: {activities.length}
            </div>
            <div className="text-sm text-gray-600">
              Total Cost: ${getTotalCost()}
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => {
                setSelectedDay(1);
                setSelectedTimeSlot({ hour: 9, time: '9:00' });
                setShowActivitySelector(true);
              }}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add Activity
            </button>
            <button
              onClick={() => {
                setSelectedDay(1);
                setSelectedTimeSlot({ hour: 12, time: '12:00' });
                setShowRestaurantSelector(true);
              }}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              <Utensils className="w-4 h-4" />
              Add Restaurant
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
