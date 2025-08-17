export interface ActivityTemplate {
  id: string;
  title: string;
  category: 'activity' | 'restaurant';
  tags: string[];
  base_cost_usd: number;
  duration_hours: number;
  time_slots: ('morning' | 'afternoon' | 'evening')[];
  description: string;
}

export const ACTIVITY_TEMPLATES: ActivityTemplate[] = [
  // Activities
  {
    id: 'arch-walk',
    title: "Old Town Architecture Walk",
    category: 'activity',
    tags: ["architecture", "walkable", "cultural", "self-guided"],
    base_cost_usd: 0,
    duration_hours: 3,
    time_slots: ["morning", "afternoon"],
    description: "Self-guided exploration of historic architecture"
  },
  {
    id: 'river-cruise',
    title: "Private River Cruise",
    category: 'activity',
    tags: ["river", "quiet", "romantic", "private"],
    base_cost_usd: 220,
    duration_hours: 2,
    time_slots: ["afternoon", "evening"],
    description: "Private boat tour with scenic river views"
  },
  {
    id: 'art-museum',
    title: "Contemporary Art Museum",
    category: 'activity',
    tags: ["art", "design", "indoor", "cultural"],
    base_cost_usd: 25,
    duration_hours: 4,
    time_slots: ["morning", "afternoon"],
    description: "Modern and contemporary art collection"
  },
  {
    id: 'food-tour',
    title: "Street Food Walking Tour",
    category: 'activity',
    tags: ["food", "local", "group", "walking"],
    base_cost_usd: 65,
    duration_hours: 3,
    time_slots: ["afternoon", "evening"],
    description: "Guided tour of local street food scene"
  },
  {
    id: 'hiking-trip',
    title: "Hiking Day Trip",
    category: 'activity',
    tags: ["hiking", "nature", "outdoor", "adventure"],
    base_cost_usd: 45,
    duration_hours: 8,
    time_slots: ["morning"],
    description: "Full day hiking in nearby nature area"
  },
  {
    id: 'history-museum',
    title: "Historical Museum Tour",
    category: 'activity',
    tags: ["history", "culture", "indoor", "guided"],
    base_cost_usd: 35,
    duration_hours: 2.5,
    time_slots: ["morning", "afternoon"],
    description: "Guided tour of local history and heritage"
  },
  {
    id: 'botanical-garden',
    title: "Botanical Garden Visit",
    category: 'activity',
    tags: ["gardens", "peaceful", "accessible", "nature"],
    base_cost_usd: 15,
    duration_hours: 2,
    time_slots: ["morning", "afternoon"],
    description: "Beautiful botanical gardens with accessibility features"
  },
  {
    id: 'local-market',
    title: "Local Market Experience",
    category: 'activity',
    tags: ["local", "food", "shopping", "cultural"],
    base_cost_usd: 20,
    duration_hours: 2,
    time_slots: ["morning"],
    description: "Explore traditional local market"
  },
  {
    id: 'sunset-hike',
    title: "Sunset Viewpoint Hike",
    category: 'activity',
    tags: ["hiking", "nature", "scenic", "photography"],
    base_cost_usd: 0,
    duration_hours: 3,
    time_slots: ["afternoon", "evening"],
    description: "Moderate hike to scenic sunset viewpoint"
  },
  {
    id: 'cooking-class',
    title: "Traditional Cooking Class",
    category: 'activity',
    tags: ["food", "cultural", "hands-on", "local"],
    base_cost_usd: 85,
    duration_hours: 4,
    time_slots: ["morning", "afternoon"],
    description: "Learn to cook traditional local dishes"
  },
  {
    id: 'jazz-club',
    title: "Underground Jazz Club",
    category: 'activity',
    tags: ["music", "nightlife", "local", "intimate"],
    base_cost_usd: 40,
    duration_hours: 3,
    time_slots: ["evening"],
    description: "Intimate jazz performance in historic venue"
  },
  {
    id: 'accessible-tour',
    title: "Accessibility-Friendly City Tour",
    category: 'activity',
    tags: ["accessible", "cultural", "guided", "comfortable"],
    base_cost_usd: 60,
    duration_hours: 3,
    time_slots: ["morning", "afternoon"],
    description: "Wheelchair accessible tour with comfortable pace"
  },

  // Restaurants
  {
    id: 'fine-dining',
    title: "Michelin-Starred Restaurant",
    category: 'restaurant',
    tags: ["fine-dining", "luxury", "romantic", "expensive"],
    base_cost_usd: 180,
    duration_hours: 3,
    time_slots: ["evening"],
    description: "Premium fine dining experience"
  },
  {
    id: 'local-tavern',
    title: "Traditional Local Tavern",
    category: 'restaurant',
    tags: ["local", "traditional", "casual", "authentic"],
    base_cost_usd: 45,
    duration_hours: 2,
    time_slots: ["afternoon", "evening"],
    description: "Authentic local cuisine in traditional setting"
  },
  {
    id: 'rooftop-bar',
    title: "Rooftop Bar & Restaurant",
    category: 'restaurant',
    tags: ["views", "modern", "romantic", "trendy"],
    base_cost_usd: 75,
    duration_hours: 2.5,
    time_slots: ["afternoon", "evening"],
    description: "Modern cuisine with panoramic city views"
  },
  {
    id: 'street-food-market',
    title: "Street Food Market",
    category: 'restaurant',
    tags: ["street-food", "local", "budget", "casual"],
    base_cost_usd: 25,
    duration_hours: 1.5,
    time_slots: ["morning", "afternoon", "evening"],
    description: "Diverse local street food vendors"
  },
  {
    id: 'wine-bar',
    title: "Local Wine Bar",
    category: 'restaurant',
    tags: ["wine", "quiet", "intimate", "local"],
    base_cost_usd: 55,
    duration_hours: 2,
    time_slots: ["afternoon", "evening"],
    description: "Curated local wines with small plates"
  },
  {
    id: 'vegetarian-cafe',
    title: "Vegetarian Garden Cafe",
    category: 'restaurant',
    tags: ["vegetarian", "healthy", "garden", "peaceful"],
    base_cost_usd: 35,
    duration_hours: 1.5,
    time_slots: ["morning", "afternoon"],
    description: "Fresh vegetarian cuisine in garden setting"
  },
  {
    id: 'riverside-restaurant',
    title: "Riverside Restaurant",
    category: 'restaurant',
    tags: ["river-views", "scenic", "outdoor", "relaxed"],
    base_cost_usd: 65,
    duration_hours: 2,
    time_slots: ["afternoon", "evening"],
    description: "Dining with beautiful river views"
  },
  {
    id: 'historic-cafe',
    title: "Historic Coffee House",
    category: 'restaurant',
    tags: ["historic", "coffee", "cultural", "quiet"],
    base_cost_usd: 20,
    duration_hours: 1,
    time_slots: ["morning", "afternoon"],
    description: "Traditional coffee house with rich history"
  }
];

export function getActivitiesByTags(tags: string[]): ActivityTemplate[] {
  return ACTIVITY_TEMPLATES.filter(activity => 
    tags.some(tag => activity.tags.includes(tag))
  );
}

export function getActivitiesByCategory(category: 'activity' | 'restaurant'): ActivityTemplate[] {
  return ACTIVITY_TEMPLATES.filter(template => template.category === category);
}

export function getRandomActivities(count: number = 8): ActivityTemplate[] {
  const shuffled = [...ACTIVITY_TEMPLATES].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

export function getActivityById(id: string): ActivityTemplate | null {
  return ACTIVITY_TEMPLATES.find(template => template.id === id) || null;
}