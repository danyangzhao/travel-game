import { TravelerTruth, PlayerPlan, AIFeedback, AIScore, RubricScore } from '@/types/game';
import hotelsData from '@/data/hotels.json';
import climateData from '@/data/climate.json';

export function evaluatePlan(traveler: TravelerTruth, plan: PlayerPlan, submissionNumber: number): AIFeedback {
  const feedback: AIFeedback = {
    submission: submissionNumber,
    deltas: [],
    hints: [],
    nits: []
  };

  // Reveal hidden preferences based on submission number
  const hiddenToReveal = traveler.hidden.slice(0, submissionNumber * 2);
  
  hiddenToReveal.forEach(hidden => {
    feedback.deltas.push({
      kind: 'reveal',
      level: hidden.type === 'hard' ? 'hard' : 'soft',
      text: hidden.text
    });
  });

  // Generate hints based on current plan
  if (plan.hotel) {
    const hotel = plan.hotel;
    const hotelData = hotelsData[plan.destination.city as keyof typeof hotelsData];
    const selectedHotel = hotelData?.find(h => h.hotel_id === hotel.hotel_id);
    
    if (selectedHotel) {
      if (selectedHotel.tags.includes('chain') && traveler.persona.dislikes.includes('chain hotels')) {
        feedback.hints.push('Consider avoiding chain hotels based on preferences.');
      }
      
      if (selectedHotel.walk_score < traveler.trip.hotel.walk_score_min) {
        feedback.hints.push('This hotel may not meet the walkability requirements.');
      }
    }
  }

  // Check climate compatibility
  if (plan.dates && plan.destination.city) {
    const cityClimate = climateData[plan.destination.city as keyof typeof climateData];
    if (cityClimate) {
      const checkInMonth = new Date(plan.dates.check_in).toLocaleDateString('en-US', { month: 'short' }).toLowerCase();
      const monthClimate = cityClimate[checkInMonth as keyof typeof cityClimate];
      
      if (monthClimate) {
        if (monthClimate.humidity_band === 'high' && traveler.persona.dealbreakers.includes('avoid humid climates')) {
          feedback.nits.push('This destination may have high humidity during your dates.');
        }
      }
    }
  }

  // Activity suggestions
  if (plan.activities && plan.activities.length > 0) {
    const hasArtActivity = plan.activities.some(activity => 
      activity.tags.includes('art') || activity.title.toLowerCase().includes('museum')
    );
    
    if (!hasArtActivity && traveler.persona.nice_to_have.includes('art museums')) {
      feedback.hints.push('Consider adding an art museum visit to your itinerary.');
    }
  }

  return feedback;
}

export function scorePlan(traveler: TravelerTruth, plan: PlayerPlan): AIScore {
  const rubric = {
    budget: scoreBudget(traveler, plan),
    hotel: scoreHotel(traveler, plan),
    activities: scoreActivities(traveler, plan),
    logistics: scoreLogistics(traveler, plan),
    assumptions: scoreAssumptions(traveler, plan),
    presentation: scorePresentation(plan)
  };

  const scoreTotal = Object.values(rubric).reduce((sum, score) => sum + score.score, 0);
  const pass = scoreTotal >= 80;

  return {
    score_total: scoreTotal,
    rubric,
    pass,
    explanation_short: generateShortExplanation(rubric, pass),
    explanation_long: generateLongExplanation(traveler, plan, rubric)
  };
}

function scoreBudget(traveler: TravelerTruth, plan: PlayerPlan): RubricScore {
  if (!plan.hotel) return { score: 0, out_of: 25, notes: 'No hotel selected' };

  const hotelCost = plan.hotel.price_total_usd;
  const activityCost = plan.activities?.reduce((sum, activity) => sum + activity.est_cost_usd, 0) || 0;
  const totalCost = hotelCost + activityCost;
  const budget = traveler.trip.budget_usd;
  
  const percentage = (totalCost / budget) * 100;
  
  if (percentage <= 100) {
    const score = Math.max(20, 25 - Math.floor((100 - percentage) / 10));
    return { score, out_of: 25, notes: `$${totalCost} of $${budget} budget used` };
  } else {
    const score = Math.max(0, 25 - Math.floor((percentage - 100) / 5));
    return { score, out_of: 25, notes: `$${totalCost} exceeds $${budget} budget` };
  }
}

function scoreHotel(traveler: TravelerTruth, plan: PlayerPlan): RubricScore {
  if (!plan.hotel) return { score: 0, out_of: 25, notes: 'No hotel selected' };

  let score = 0;
  const notes: string[] = [];

  // Check star rating
  if (plan.hotel.stars >= traveler.trip.hotel.min_stars) {
    score += 8;
    notes.push(`${plan.hotel.stars}★ meets minimum`);
  } else {
    notes.push(`${plan.hotel.stars}★ below minimum ${traveler.trip.hotel.min_stars}★`);
  }

  // Check walk score
  if (plan.hotel.walk_score >= traveler.trip.hotel.walk_score_min) {
    score += 8;
    notes.push('Walkability ✓');
  } else {
    notes.push(`Walk score ${plan.hotel.walk_score} below ${traveler.trip.hotel.walk_score_min}`);
  }

  // Check style preferences
  const hotelData = hotelsData[plan.destination.city as keyof typeof hotelsData];
  const selectedHotel = hotelData?.find(h => h.hotel_id === plan.hotel.hotel_id);
  
  if (selectedHotel) {
    const hasPreferredStyle = selectedHotel.tags.some(tag => 
      traveler.trip.hotel.pref_style.includes(tag)
    );
    if (hasPreferredStyle) {
      score += 5;
      notes.push('Style preference ✓');
    }

    // Check for dealbreakers
    const hasDealbreaker = selectedHotel.tags.some(tag => 
      traveler.persona.dislikes.includes(tag + ' hotels') || 
      traveler.persona.dealbreakers.includes('no ' + tag)
    );
    if (!hasDealbreaker) {
      score += 4;
      notes.push('No dealbreakers ✓');
    } else {
      notes.push('Contains dealbreakers');
    }
  }

  return { score, out_of: 25, notes: notes.join(', ') };
}

function scoreActivities(traveler: TravelerTruth, plan: PlayerPlan): RubricScore {
  if (!plan.activities || plan.activities.length === 0) {
    return { score: 0, out_of: 20, notes: 'No activities planned' };
  }

  let score = 0;
  const notes: string[] = [];

  // Check theme alignment
  const activityTags = plan.activities.flatMap(activity => activity.tags);
  const themeMatches = traveler.trip.activities.themes.filter(theme => 
    activityTags.includes(theme)
  );
  
  if (themeMatches.length > 0) {
    score += 10;
    notes.push(`Themes: ${themeMatches.join(', ')}`);
  }

  // Check pace appropriateness
  const hasSlowActivity = plan.activities.some(activity => 
    activity.title.toLowerCase().includes('relax') || 
    activity.title.toLowerCase().includes('cruise')
  );
  
  if (traveler.trip.activities.pace === 'slow' && hasSlowActivity) {
    score += 5;
    notes.push('Pace appropriate');
  } else if (traveler.trip.activities.pace === 'fast' && !hasSlowActivity) {
    score += 5;
    notes.push('Pace appropriate');
  }

  // Check for dealbreakers
  const hasDealbreaker = plan.activities.some(activity => 
    traveler.persona.dislikes.some(dislike => 
      activity.title.toLowerCase().includes(dislike.toLowerCase())
    )
  );
  
  if (!hasDealbreaker) {
    score += 5;
    notes.push('No dealbreakers');
  }

  return { score, out_of: 20, notes: notes.join(', ') };
}

function scoreLogistics(traveler: TravelerTruth, plan: PlayerPlan): RubricScore {
  let score = 0;
  const notes: string[] = [];

  // Check climate compatibility
  if (plan.destination.city && plan.dates) {
    const cityClimate = climateData[plan.destination.city as keyof typeof climateData];
    if (cityClimate) {
      const checkInMonth = new Date(plan.dates.check_in).toLocaleDateString('en-US', { month: 'short' }).toLowerCase();
      const monthClimate = cityClimate[checkInMonth as keyof typeof cityClimate];
      
      if (monthClimate) {
        const tempOk = monthClimate.t_min_c >= traveler.trip.climate_pref.temp_c_min && 
                      monthClimate.t_max_c <= traveler.trip.climate_pref.temp_c_max;
        const humidityOk = monthClimate.humidity_band !== 'high' || 
                          traveler.trip.climate_pref.humidity_max >= 80;
        
        if (tempOk && humidityOk) {
          score += 8;
          notes.push('Climate suitable');
        } else {
          notes.push('Climate concerns');
        }
      }
    }
  }

  // Check activity timing
  const hasEveningActivity = plan.activities?.some(activity => 
    activity.title.toLowerCase().includes('evening') || 
    activity.title.toLowerCase().includes('night')
  );
  
  if (hasEveningActivity && traveler.persona.notes.includes('early bedtime')) {
    notes.push('Evening activity conflicts with early bedtime');
  } else {
    score += 4;
    notes.push('Timing appropriate');
  }

  // Check day distribution
  if (plan.activities && plan.activities.length >= 4) {
    score += 3;
    notes.push('Good activity distribution');
  }

  return { score, out_of: 15, notes: notes.join(', ') };
}

function scoreAssumptions(traveler: TravelerTruth, plan: PlayerPlan): RubricScore {
  let score = 5; // Base score
  const notes: string[] = [];

  if (plan.assumptions && plan.assumptions.length > 0) {
    // Check for reasonable assumptions
    const reasonableAssumptions = plan.assumptions.filter(assumption => {
      const lower = assumption.toLowerCase();
      return lower.includes('wealth') || lower.includes('mobility') || lower.includes('climate');
    });
    
    if (reasonableAssumptions.length > 0) {
      score += 3;
      notes.push('Reasonable assumptions made');
    }

    // Check for overfitting
    const overfittingAssumptions = plan.assumptions.filter(assumption => {
      const lower = assumption.toLowerCase();
      return lower.includes('luxury') && traveler.persona.wealth === 'low';
    });
    
    if (overfittingAssumptions.length === 0) {
      score += 2;
      notes.push('No overfitting detected');
    } else {
      score -= 1;
      notes.push('Some overfitting detected');
    }
  }

  return { score, out_of: 10, notes: notes.join(', ') };
}

function scorePresentation(plan: PlayerPlan): RubricScore {
  let score = 0;
  const notes: string[] = [];

  if (plan.activities && plan.activities.length > 0) {
    score += 3;
    notes.push('Activities planned');
  }

  if (plan.hotel) {
    score += 1;
    notes.push('Hotel selected');
  }

  if (plan.notes && plan.notes.length > 10) {
    score += 1;
    notes.push('Notes provided');
  }

  return { score, out_of: 5, notes: notes.join(', ') };
}

function generateShortExplanation(
  rubric: Record<string, { score: number; out_of: number; notes: string }>,
  pass: boolean
): string {
  const strengths = Object.entries(rubric)
    .filter(([_, score]) => score.score > score.out_of * 0.8)
    .map(([key, _]) => key);
  
  const weaknesses = Object.entries(rubric)
    .filter(([_, score]) => score.score < score.out_of * 0.6)
    .map(([key, _]) => key);

  if (pass) {
    return `Strong performance in ${strengths.join(', ')}.`;
  } else {
    return `Needs improvement in ${weaknesses.join(', ')}.`;
  }
}

function generateLongExplanation(
  traveler: TravelerTruth,
  plan: PlayerPlan,
  rubric: Record<string, { score: number; out_of: number; notes: string }>
): string {
  const explanations: string[] = [];

  if (rubric.budget.score > 0) {
    explanations.push(`Budget: ${rubric.budget.notes}`);
  }

  if (rubric.hotel.score > 0) {
    explanations.push(`Hotel: ${rubric.hotel.notes}`);
  }

  if (rubric.activities.score > 0) {
    explanations.push(`Activities: ${rubric.activities.notes}`);
  }

  if (rubric.logistics.score > 0) {
    explanations.push(`Logistics: ${rubric.logistics.notes}`);
  }

  return explanations.join('. ');
}
