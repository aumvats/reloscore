import type { ForecastData } from '@/types';
import { weatherCodeToCondition } from '@/lib/utils';

export async function fetchForecast(lat: number, lng: number): Promise<ForecastData | null> {
  try {
    const res = await fetch(`/api/forecast?lat=${lat}&lng=${lng}`);
    if (!res.ok) {
      console.error('Forecast API non-OK response', { status: res.status, lat, lng });
      return null;
    }

    const data = await res.json();
    return processForecastData(data);
  } catch (err) {
    console.error('Failed to fetch forecast data', err);
    return null;
  }
}

function processForecastData(data: {
  current: { temperature_2m: number; weathercode: number };
  daily: {
    time: string[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_probability_max: number[];
  };
}): ForecastData {
  return {
    temp_f: Math.round(data.current.temperature_2m),
    condition: weatherCodeToCondition(data.current.weathercode),
    weathercode: data.current.weathercode,
    daily: data.daily.time.slice(1, 4).map((date, i) => ({
      date,
      high: Math.round(data.daily.temperature_2m_max[i + 1]),
      low: Math.round(data.daily.temperature_2m_min[i + 1]),
      precip_prob: data.daily.precipitation_probability_max[i + 1],
    })),
  };
}
