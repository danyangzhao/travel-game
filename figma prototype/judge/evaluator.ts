import { TravelerTruth, PlayerPlan, AIFeedback, AIScore, HiddenPreference } from '../types/game';
import { getClimateForDate } from '../data/climate';

export function evaluateSubmission(
  traveler: TravelerTruth,
  plan: PlayerPlan,
  alreadyRevealed: HiddenPreference[]
): AIFeedback {
  const submission = alreadyRevealed.length === 0 ? 1 : 2;
  const unrevealed = traveler.hidden.filter(h => !alreadyRevealed.some(r => r.text === h.text));
  
  // Select 2-3 preferences to reveal
  const toReveal = unrevealed.slice(0, Math.min(2, unrevealed.length));
  
  const hints: string[] = [];
  const nits: string[] = [];

  // Generate hints based on current plan
  if (!plan.hotel) {
    hints.push("Don't forget to select a hotel that matches the traveler's preferences.");
  } else {
    // Check hotel against preferences
    if (traveler.trip.hotel.min_stars > plan.hotel.stars) {
      hints.push(`Consider a hotel with at least ${traveler.trip.hotel.min_stars} stars.`);
    }
    
    if (plan.hotel.walk_score < traveler.trip.hotel.walk_score_min) {
      hints.push("The traveler values walkability - look for a more central location.");
    }

    // Check for boutique preference
    if (traveler.trip.hotel.pref_style.includes('boutique') && plan.hotel.tags.includes('chain')) {
      nits.push("This traveler seems to prefer unique, boutique experiences over chain hotels.");
    }
  }

  // Check climate using sample date from travel window
  if (plan.destination.city) {
    const climate = getClimateForDate(plan.destination.city, traveler.trip.window.earliest);
    if (climate) {
      const { temp_c_min, temp_c_max, humidity_max } = traveler.trip.climate_pref;
      
      if (climate.t_min_c < temp_c_min || climate.t_max_c > temp_c_max) {
        hints.push("Check the seasonal temperature for the travel window.");
      }
      
      if (climate.humidity_percent > humidity_max) {
        hints.push("Consider the humidity levels for the travel period.");
      }
    }
  }

  // Check activity alignment
  const planTags = plan.selectedActivities.flatMap(a => a.tags);
  const prefThemes = traveler.trip.activities.themes;
  const hasPreferredActivities = prefThemes.some(theme => planTags.includes(theme));
  
  if (!hasPreferredActivities && prefThemes.length > 0) {
    hints.push(`This traveler is particularly interested in ${prefThemes.join(', ')} activities.`);
  }

  // Check budget usage
  const totalCost = calculateTotalCost(plan, traveler.trip.window.nights);
  if (totalCost > traveler.trip.budget_usd) {
    nits.push("Your plan exceeds the budget.");
  } else if (totalCost < traveler.trip.budget_usd * 0.6) {
    hints.push("You have room in the budget for additional experiences.");
  }

  // Check activity scheduling
  if (plan.selectedActivities.length > 0 && plan.scheduledActivities.length === 0) {
    hints.push("Don't forget to schedule your selected activities to specific days.");
  }

  return {
    submission,
    deltas: toReveal.map(pref => ({
      kind: 'reveal' as const,
      level: pref.type,
      text: pref.text
    })),
    hints: hints.slice(0, 3), // Limit to 3 hints
    nits: nits.slice(0, 2)    // Limit to 2 nits
  };
}

export function scoreFinalPlan(traveler: TravelerTruth, plan: PlayerPlan): AIScore {
  const nights = traveler.trip.window.nights;
  const totalCost = calculateTotalCost(plan, nights);
  const rubric = {
    budget: scoreBudget(totalCost, traveler.trip.budget_usd),
    hotel: scoreHotel(plan.hotel, traveler),
    activities: scoreActivities(plan.selectedActivities, plan.scheduledActivities, traveler),
    logistics: scoreLogistics(plan, traveler),
    assumptions: scoreAssumptions(plan.assumptions, traveler),
    presentation: scorePresentation(plan)
  };

  const totalScore = Object.values(rubric).reduce((sum, category) => sum + category.score, 0);
  const pass = totalScore >= 80;

  return {
    score_total: totalScore,
    rubric,
    pass,
    explanation_short: pass 
      ? `Great job! Score: ${totalScore}/100. Plan meets traveler preferences.`
      : `Score: ${totalScore}/100. Some mismatches with traveler preferences.`,
    explanation_long: generateDetailedExplanation(rubric, traveler, plan)
  };
}

function calculateTotalCost(plan: PlayerPlan, nights: number): number {
  const hotelCost = plan.hotel ? plan.hotel.price_per_night_usd * nights : 0;
  const activitiesCost = plan.selectedActivities.reduce((sum, activity) => sum + activity.est_cost_usd, 0);
  return hotelCost + activitiesCost;
}

function scoreBudget(totalCost: number, budget: number): { score: number; out_of: number; notes: string } {
  const usage = totalCost / budget;
  
  if (usage > 1.1) {
    return { score: 5, out_of: 25, notes: `Over budget by $${(totalCost - budget).toFixed(0)}` };
  } else if (usage > 1.0) {
    return { score: 15, out_of: 25, notes: `Slightly over budget by $${(totalCost - budget).toFixed(0)}` };
  } else if (usage >= 0.8) {
    return { score: 25, out_of: 25, notes: `Excellent budget usage: $${totalCost.toFixed(0)} of $${budget}` };
  } else if (usage >= 0.6) {
    return { score: 20, out_of: 25, notes: `Good budget usage, some room for upgrades` };
  } else {
    return { score: 12, out_of: 25, notes: `Significant budget underutilization` };
  }
}

function scoreHotel(hotel: any, traveler: TravelerTruth): { score: number; out_of: number; notes: string } {
  if (!hotel) {
    return { score: 0, out_of: 25, notes: "No hotel selected" };
  }

  let score = 0;
  const notes: string[] = [];

  // Star rating
  if (hotel.stars >= traveler.trip.hotel.min_stars) {
    score += 8;
    notes.push(`${hotel.stars}★ meets minimum`);
  } else {
    score += 3;
    notes.push(`${hotel.stars}★ below minimum ${traveler.trip.hotel.min_stars}★`);
  }

  // Walk score
  if (hotel.walk_score >= traveler.trip.hotel.walk_score_min) {
    score += 7;
    notes.push(`Walk score ${hotel.walk_score} ✓`);
  } else {
    score += 2;
    notes.push(`Walk score ${hotel.walk_score} below ${traveler.trip.hotel.walk_score_min}`);
  }

  // Style preferences
  const styleMatch = traveler.trip.hotel.pref_style.some(style => hotel.tags.includes(style));
  if (styleMatch) {
    score += 6;
    notes.push(`Style preference match ✓`);
  } else {
    score += 2;
    notes.push(`Style preference mismatch`);
  }

  // Chain hotel check
  if (traveler.persona.dislikes.includes('chain hotels') && hotel.tags.includes('chain')) {
    score -= 2;
    notes.push(`Chain hotel conflicts with preferences`);
  }

  return { score: Math.max(0, Math.min(25, score)), out_of: 25, notes: notes.join('; ') };
}

function scoreActivities(
  selectedActivities: any[], 
  scheduledActivities: any[], 
  traveler: TravelerTruth
): { score: number; out_of: number; notes: string } {
  if (selectedActivities.length === 0) {
    return { score: 0, out_of: 20, notes: "No activities selected" };
  }

  let score = 0;
  const notes: string[] = [];
  const activityTags = selectedActivities.flatMap(a => a.tags);
  const preferredThemes = traveler.trip.activities.themes;

  // Theme alignment
  const themeMatches = preferredThemes.filter(theme => activityTags.includes(theme));
  score += Math.min(8, themeMatches.length * 2.5);
  if (themeMatches.length > 0) {
    notes.push(`Matches themes: ${themeMatches.join(', ')}`);
  }

  // Scheduling completion
  const schedulingRatio = scheduledActivities.length / selectedActivities.length;
  if (schedulingRatio === 1) {
    score += 4;
    notes.push('All activities scheduled');
  } else if (schedulingRatio >= 0.7) {
    score += 2;
    notes.push('Most activities scheduled');
  } else {
    score += 0;
    notes.push('Many activities unscheduled');
  }

  // Pace check
  const pace = traveler.trip.activities.pace;
  if (pace === 'slow' && selectedActivities.length <= 4) {
    score += 4;
    notes.push('Appropriate slow pace');
  } else if (pace === 'medium' && selectedActivities.length >= 4 && selectedActivities.length <= 7) {
    score += 4;
    notes.push('Good medium pace');
  } else if (pace === 'fast' && selectedActivities.length >= 6) {
    score += 4;
    notes.push('Great fast pace');
  } else {
    score += 1;
    notes.push('Pace mismatch');
  }

  // Mobility considerations
  if (traveler.persona.mobility === 'low') {
    const accessibleActivities = selectedActivities.filter(a => a.tags.includes('accessible') || a.tags.includes('indoor'));
    if (accessibleActivities.length >= selectedActivities.length * 0.7) {
      score += 4;
      notes.push('Mobility-friendly activities');
    } else {
      score += 1;
      notes.push('Limited accessibility consideration');
    }
  } else {
    score += 4; // No mobility restrictions
  }

  return { score: Math.min(20, score), out_of: 20, notes: notes.join('; ') };
}

function scoreLogistics(plan: PlayerPlan, traveler: TravelerTruth): { score: number; out_of: number; notes: string } {
  let score = 8; // Base score
  const notes: string[] = [];

  // Climate check using sample date
  if (plan.destination.city) {
    const climate = getClimateForDate(plan.destination.city, traveler.trip.window.earliest);
    if (climate) {
      const { temp_c_min, temp_c_max, humidity_max } = traveler.trip.climate_pref;
      
      const tempOk = climate.t_min_c >= temp_c_min && climate.t_max_c <= temp_c_max;
      const humidityOk = climate.humidity_percent <= humidity_max;
      
      if (tempOk && humidityOk) {
        score += 5;
        notes.push('Climate optimal');
      } else if (tempOk || humidityOk) {
        score += 2;
        notes.push('Climate acceptable');
      } else {
        score += 0;
        notes.push('Climate poor match');
      }
    }
  }

  // Activity distribution check
  if (plan.scheduledActivities.length > 0) {
    const days = traveler.trip.window.nights;
    const activitiesPerDay = plan.scheduledActivities.length / days;
    if (activitiesPerDay >= 1 && activitiesPerDay <= 2) {
      score += 2;
      notes.push('Good activity distribution');
    } else {
      notes.push('Activity distribution could be improved');
    }
  }

  return { score: Math.min(15, score), out_of: 15, notes: notes.join('; ') };
}

function scoreAssumptions(assumptions: string[], traveler: TravelerTruth): { score: number; out_of: number; notes: string } {
  let score = 5; // Base score for making assumptions

  if (assumptions.length === 0) {
    return { score: 2, out_of: 10, notes: "No assumptions documented" };
  }

  // Check for good inferences
  const goodAssumptions = assumptions.filter(assumption => {
    const lower = assumption.toLowerCase();
    if (traveler.persona.wealth === 'high' && lower.includes('luxury')) return true;
    if (traveler.persona.wealth === 'low' && (lower.includes('budget') || lower.includes('affordable'))) return true;
    if (traveler.persona.mobility === 'low' && (lower.includes('accessible') || lower.includes('mobility'))) return true;
    return false;
  });

  score += Math.min(5, goodAssumptions.length * 2);
  
  return {
    score: Math.min(10, score),
    out_of: 10,
    notes: `${assumptions.length} assumptions made, ${goodAssumptions.length} well-reasoned`
  };
}

function scorePresentation(plan: PlayerPlan): { score: number; out_of: number; notes: string } {
  let score = 0;
  
  if (plan.destination.city && plan.destination.country) score += 1;
  if (plan.hotel) score += 1;
  if (plan.selectedActivities.length > 0) score += 1;
  if (plan.scheduledActivities.length > 0) score += 1;
  if (plan.notes.trim().length > 0) score += 1;

  return {
    score,
    out_of: 5,
    notes: score === 5 ? "Complete plan presentation" : "Missing some plan details"
  };
}

function generateDetailedExplanation(rubric: any, traveler: TravelerTruth, plan: PlayerPlan): string {
  const parts = [
    `Budget: ${rubric.budget.notes}`,
    `Hotel: ${rubric.hotel.notes}`,
    `Activities: ${rubric.activities.notes}`,
    `Logistics: ${rubric.logistics.notes}`,
  ];

  return parts.join('. ') + '.';
}