export type City = {
  name: string;
  state: string;
  lat: number;
  lng: number;
};

export type ClimateInputs = {
  sunny_days: number;
  comfort_days: number;
  extreme_heat_days: number;
  freezing_days: number;
  annual_precip_inches: number;
  monthly_temps: number[]; // 12 monthly avg highs (°F)
  monthly_lows: number[]; // 12 monthly avg lows (°F)
  monthly_precip: number[]; // 12 monthly precip (inches)
  monthly_sunny_days: number[]; // 12 monthly sunny day counts
};

export type DemographicsInputs = {
  median_income: number;
  median_property_value: number;
  poverty_rate: number;
  bachelors_pct: number;
  population: number;
  employment_diversity: number;
  top_industries: string[];
};

export type SubScores = {
  climate: number | null;
  affordability: number | null;
  demographics: number | null;
};

export type ForecastData = {
  temp_f: number;
  condition: string;
  weathercode: number;
  daily: DailyForecast[];
};

export type DailyForecast = {
  date: string;
  high: number;
  low: number;
  precip_prob: number;
};

export type CityData = {
  city: City;
  climate: ClimateInputs | null;
  demographics: DemographicsInputs | null;
  forecast: ForecastData | null;
  scores: SubScores;
  composite: number | null;
};

export type Profile = {
  id: string;
  tier: 'free' | 'pro';
  comparisons_this_month: number;
  reset_date: string;
};

export type SavedComparison = {
  id: string;
  user_id: string;
  city1_name: string;
  city1_state: string;
  city2_name: string;
  city2_state: string;
  composite_scores: Record<string, number>;
  created_at: string;
};
