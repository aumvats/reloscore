'use client';

import type { CityData } from '@/types';
import { Card } from '@/components/ui/Card';
import { weatherCodeToIcon } from '@/lib/utils';
import { format, parseISO } from 'date-fns';

interface WeatherWidgetProps {
  cityData: CityData[];
}

export function WeatherWidget({ cityData }: WeatherWidgetProps) {
  const withForecast = cityData.filter((cd) => cd.forecast !== null);
  if (withForecast.length === 0) return null;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {cityData.map((cd, idx) => {
        if (!cd.forecast) return null;
        return (
          <Card
            key={cd.city.name + cd.city.state}
            padding="sm"
            className="animate-fade-in-up"
            style={{ animationDelay: `${idx * 80}ms` }}
          >
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-[11px] text-text-secondary font-semibold uppercase tracking-wider mb-0.5">
                  Right Now
                </p>
                <p className="text-sm font-semibold text-text-primary">
                  {cd.city.name}
                </p>
              </div>
              <div className="text-right">
                <span className="text-3xl font-heading font-bold text-text-primary tabular-nums">
                  {cd.forecast.temp_f}°
                </span>
                <span className="text-lg text-text-secondary font-heading">F</span>
              </div>
            </div>
            <p className="text-sm text-text-secondary mb-3">
              {weatherCodeToIcon(cd.forecast.weathercode)} {cd.forecast.condition}
            </p>
            <div className="flex gap-2">
              {cd.forecast.daily.map((day) => (
                <div
                  key={day.date}
                  className="flex-1 text-center bg-bg rounded-md py-2 px-1"
                >
                  <p className="text-[11px] text-text-secondary font-medium">
                    {format(parseISO(day.date), 'EEE')}
                  </p>
                  <p className="text-sm font-semibold text-text-primary tabular-nums mt-0.5">
                    {day.high}°
                  </p>
                  <p className="text-[11px] text-text-secondary tabular-nums">{day.low}°</p>
                </div>
              ))}
            </div>
          </Card>
        );
      })}
    </div>
  );
}
