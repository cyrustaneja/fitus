// ================================================================
// FitUs Dynamic Goal Achievement Date & Adaptive Strategy Engine
// Computes estimated goal date based on weight trend & exercise adherence.
// ================================================================

export interface GoalDatePrediction {
  current_weight_kg: number;
  target_weight_kg: number;
  remaining_weight_kg: number;
  weekly_rate_kg: number; // e.g. 0.5 kg/week
  projected_weeks: number;
  projected_date: string; // ISO date string (YYYY-MM-DD)
  adherence_impact_days: number; // Shift in days (+/-) based on adherence
  status: 'ON_TRACK' | 'AHEAD_OF_SCHEDULE' | 'BEHIND_SCHEDULE' | 'STALLED';
  recommendation: string;
}

/**
 * Calculates dynamic goal achievement date based on current progress metrics
 */
export function calculateGoalAchievementDate(
  currentWeight: number,
  targetWeight: number,
  weeklyRateKg: number = 0.5,
  adherenceScore: number = 0.88,
  startDate: Date = new Date()
): GoalDatePrediction {
  const remainingKg = Math.max(0, currentWeight - targetWeight);
  
  // Safe rate constraint: minimum 0.2kg/week, max 1.0kg/week
  const effectiveRate = Math.max(0.2, Math.min(1.0, weeklyRateKg * (adherenceScore / 0.85)));
  
  const totalWeeksNeeded = remainingKg / effectiveRate;
  const totalDaysNeeded = Math.round(totalWeeksNeeded * 7);

  const projectedDate = new Date(startDate);
  projectedDate.setDate(projectedDate.getDate() + totalDaysNeeded);

  // Adherence impact variance compared to standard 100% adherence
  const idealDaysNeeded = Math.round((remainingKg / weeklyRateKg) * 7);
  const adherenceImpactDays = totalDaysNeeded - idealDaysNeeded;

  let status: GoalDatePrediction['status'] = 'ON_TRACK';
  let recommendation = 'Maintain current nutrition and training consistency.';

  if (adherenceImpactDays > 7) {
    status = 'BEHIND_SCHEDULE';
    recommendation = `Adherence variance added ~${adherenceImpactDays} days to target date. Increasing daily steps by +1,000 will recover 4 days.`;
  } else if (adherenceImpactDays < -3) {
    status = 'AHEAD_OF_SCHEDULE';
    recommendation = `Excellent progress! Reaching target ~${Math.abs(adherenceImpactDays)} days faster than initial estimate.`;
  } else if (effectiveRate < 0.25) {
    status = 'STALLED';
    recommendation = 'Weight trend is plateaued. Review logging accuracy and weekend intake.';
  }

  return {
    current_weight_kg: currentWeight,
    target_weight_kg: targetWeight,
    remaining_weight_kg: Number(remainingKg.toFixed(1)),
    weekly_rate_kg: Number(effectiveRate.toFixed(2)),
    projected_weeks: Number(totalWeeksNeeded.toFixed(1)),
    projected_date: projectedDate.toISOString().split('T')[0],
    adherence_impact_days: adherenceImpactDays,
    status,
    recommendation,
  };
}
