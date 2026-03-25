import type { ClimateInputs, DemographicsInputs, SubScores } from '@/types';
import { clamp } from './utils';

export function computeClimateScore(inputs: ClimateInputs): number {
  const sunshine_score = Math.min(inputs.sunny_days / 260, 1.0) * 30;
  const comfort_score = Math.min(inputs.comfort_days / 250, 1.0) * 35;
  const extreme_penalty = Math.min(inputs.extreme_heat_days / 60, 1.0) * 15;
  const freeze_penalty = Math.min(inputs.freezing_days / 120, 1.0) * 10;
  const rain_penalty = Math.min(inputs.annual_precip_inches / 60, 1.0) * 10;

  const raw = sunshine_score + comfort_score - extreme_penalty - freeze_penalty - rain_penalty;
  return Math.round(clamp(raw, 0, 100));
}

export function computeAffordabilityScore(inputs: DemographicsInputs): number {
  const price_to_income = inputs.median_income > 0
    ? inputs.median_property_value / inputs.median_income
    : Infinity;
  const ratio_score = Math.max(0, (8.0 - price_to_income) / 8.0) * 60;
  const income_score = Math.min(inputs.median_income / 100000, 1.0) * 25;
  const poverty_penalty = Math.min(inputs.poverty_rate / 25.0, 1.0) * 15;

  const raw = ratio_score + income_score - poverty_penalty;
  return Math.round(clamp(raw, 0, 100));
}

export function computeDemographicScore(inputs: DemographicsInputs): number {
  const education_score = Math.min(inputs.bachelors_pct / 50.0, 1.0) * 40;
  const pop_score = Math.min(inputs.population / 500000, 1.0) * 30;
  const diversity_score = Math.min(inputs.employment_diversity / 5.0, 1.0) * 30;

  const raw = education_score + pop_score + diversity_score;
  return Math.round(clamp(raw, 0, 100));
}

export function computeComposite(
  scores: SubScores,
  weights = { climate: 1 / 3, affordability: 1 / 3, demographics: 1 / 3 }
): number | null {
  const entries: [number, number][] = [];
  if (scores.climate !== null) entries.push([scores.climate, weights.climate]);
  if (scores.affordability !== null) entries.push([scores.affordability, weights.affordability]);
  if (scores.demographics !== null) entries.push([scores.demographics, weights.demographics]);

  if (entries.length === 0) return null;

  const totalWeight = entries.reduce((sum, [, w]) => sum + w, 0);
  const weightedSum = entries.reduce((sum, [score, w]) => sum + score * w, 0);
  return Math.round(weightedSum / totalWeight);
}
