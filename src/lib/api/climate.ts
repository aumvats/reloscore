import type { ClimateInputs } from '@/types';

export async function fetchClimateData(lat: number, lng: number): Promise<ClimateInputs | null> {
  try {
    const res = await fetch(`/api/climate?lat=${lat}&lng=${lng}`);
    if (!res.ok) {
      console.error('Climate API non-OK response', { status: res.status, lat, lng });
      return null;
    }

    const data = await res.json();
    return processClimateData(data);
  } catch (err) {
    console.error('Failed to fetch climate data', err);
    return null;
  }
}

function processClimateData(data: {
  daily: {
    temperature_2m_max: (number | null)[];
    temperature_2m_min: (number | null)[];
    temperature_2m_mean: (number | null)[];
    precipitation_sum: (number | null)[];
    sunshine_duration: (number | null)[];
    time: string[];
  };
}): ClimateInputs {
  const daily = data.daily;
  const years = daily.time.length / 365;

  let sunnyDays = 0;
  let comfortDays = 0;
  let extremeHeatDays = 0;
  let freezingDays = 0;
  let totalPrecip = 0;

  // Monthly accumulators
  const monthlyHighs = new Array(12).fill(0);
  const monthlyLows = new Array(12).fill(0);
  const monthlyPrecip = new Array(12).fill(0);
  const monthlySunnyDays = new Array(12).fill(0);
  const monthlyCounts = new Array(12).fill(0);

  for (let i = 0; i < daily.time.length; i++) {
    const month = new Date(daily.time[i]).getMonth();
    const tMax = daily.temperature_2m_max[i];
    const tMin = daily.temperature_2m_min[i];
    const tMean = daily.temperature_2m_mean[i];
    const precip = daily.precipitation_sum[i] ?? 0;
    const sunshineSec = daily.sunshine_duration[i] ?? 0;
    const sunshineHours = sunshineSec / 3600;

    if (sunshineHours > 6) sunnyDays++;
    if (tMean !== null && tMean >= 55 && tMean <= 85) comfortDays++;
    if (tMax !== null && tMax > 95) extremeHeatDays++;
    if (tMin !== null && tMin < 32) freezingDays++;
    totalPrecip += precip;

    if (tMax !== null) monthlyHighs[month] += tMax;
    if (tMin !== null) monthlyLows[month] += tMin;
    monthlyPrecip[month] += precip;
    if (sunshineHours > 6) monthlySunnyDays[month]++;
    monthlyCounts[month]++;
  }

  // Average per year
  const avgFactor = Math.max(years, 1);

  return {
    sunny_days: Math.round(sunnyDays / avgFactor),
    comfort_days: Math.round(comfortDays / avgFactor),
    extreme_heat_days: Math.round(extremeHeatDays / avgFactor),
    freezing_days: Math.round(freezingDays / avgFactor),
    annual_precip_inches: Math.round((totalPrecip / avgFactor) * 10) / 10,
    monthly_temps: monthlyHighs.map((sum, i) =>
      monthlyCounts[i] > 0 ? Math.round(sum / monthlyCounts[i]) : 0
    ),
    monthly_lows: monthlyLows.map((sum, i) =>
      monthlyCounts[i] > 0 ? Math.round(sum / monthlyCounts[i]) : 0
    ),
    monthly_precip: monthlyPrecip.map((sum, i) =>
      monthlyCounts[i] > 0
        ? Math.round((sum / monthlyCounts[i]) * (365 / 12) * 10) / 10
        : 0
    ),
    monthly_sunny_days: monthlySunnyDays.map((sum) =>
      Math.round(sum / avgFactor)
    ),
  };
}
