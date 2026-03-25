'use client';

import dynamic from 'next/dynamic';
import type { CityData } from '@/types';
import { Card } from '@/components/ui/Card';

const LineChart = dynamic(
  () => import('recharts').then((mod) => mod.LineChart),
  { ssr: false }
);
const Line = dynamic(
  () => import('recharts').then((mod) => mod.Line),
  { ssr: false }
);
const XAxis = dynamic(
  () => import('recharts').then((mod) => mod.XAxis),
  { ssr: false }
);
const YAxis = dynamic(
  () => import('recharts').then((mod) => mod.YAxis),
  { ssr: false }
);
const Tooltip = dynamic(
  () => import('recharts').then((mod) => mod.Tooltip),
  { ssr: false }
);
const ResponsiveContainer = dynamic(
  () => import('recharts').then((mod) => mod.ResponsiveContainer),
  { ssr: false }
);
const BarChart = dynamic(
  () => import('recharts').then((mod) => mod.BarChart),
  { ssr: false }
);
const Bar = dynamic(
  () => import('recharts').then((mod) => mod.Bar),
  { ssr: false }
);
const Legend = dynamic(
  () => import('recharts').then((mod) => mod.Legend),
  { ssr: false }
);

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const COLORS = ['#0891B2', '#EA580C', '#10B981', '#F59E0B'];

interface ClimatePanelProps {
  cityData: CityData[];
}

export function ClimatePanel({ cityData }: ClimatePanelProps) {
  const withClimate = cityData.filter((cd) => cd.climate !== null);
  if (withClimate.length === 0) {
    return (
      <Card>
        <div className="text-center py-10">
          <p className="text-text-secondary">Climate data temporarily unavailable.</p>
          <p className="text-text-secondary text-sm mt-1">Showing demographic comparison only.</p>
        </div>
      </Card>
    );
  }

  // Temperature chart data
  const tempData = MONTHS.map((month, i) => {
    const entry: Record<string, string | number> = { month };
    withClimate.forEach((cd) => {
      if (cd.climate) {
        entry[`${cd.city.name} High`] = cd.climate.monthly_temps[i];
        entry[`${cd.city.name} Low`] = cd.climate.monthly_lows[i];
      }
    });
    return entry;
  });

  // Precipitation chart data
  const precipData = MONTHS.map((month, i) => {
    const entry: Record<string, string | number> = { month };
    withClimate.forEach((cd) => {
      if (cd.climate) {
        entry[cd.city.name] = cd.climate.monthly_precip[i];
      }
    });
    return entry;
  });

  return (
    <div className="space-y-6 animate-fade-in-up">
      <Card>
        <h3 className="font-heading font-semibold text-base mb-1">Monthly Temperature</h3>
        <p className="text-text-secondary text-sm mb-4">Average highs and lows (°F) over the past 10 years</p>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={tempData}>
            <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#78716C' }} axisLine={{ stroke: '#D6D3D1' }} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: '#78716C' }} axisLine={false} tickLine={false} width={35} />
            <Tooltip
              contentStyle={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #D6D3D1',
                borderRadius: '8px',
                boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
                fontSize: '13px',
              }}
            />
            <Legend wrapperStyle={{ fontSize: '12px' }} />
            {withClimate.map((cd, i) => (
              <Line
                key={cd.city.name + '-high'}
                type="monotone"
                dataKey={`${cd.city.name} High`}
                stroke={COLORS[i % COLORS.length]}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4, strokeWidth: 0 }}
              />
            ))}
            {withClimate.map((cd, i) => (
              <Line
                key={cd.city.name + '-low'}
                type="monotone"
                dataKey={`${cd.city.name} Low`}
                stroke={COLORS[i % COLORS.length]}
                strokeWidth={1}
                strokeDasharray="4 4"
                dot={false}
                activeDot={{ r: 3, strokeWidth: 0 }}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </Card>

      <Card>
        <h3 className="font-heading font-semibold text-base mb-1">Monthly Precipitation</h3>
        <p className="text-text-secondary text-sm mb-4">Average rainfall in inches per month</p>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={precipData}>
            <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#78716C' }} axisLine={{ stroke: '#D6D3D1' }} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: '#78716C' }} axisLine={false} tickLine={false} width={35} />
            <Tooltip
              contentStyle={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #D6D3D1',
                borderRadius: '8px',
                boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
                fontSize: '13px',
              }}
            />
            <Legend wrapperStyle={{ fontSize: '12px' }} />
            {withClimate.map((cd, i) => (
              <Bar
                key={cd.city.name}
                dataKey={cd.city.name}
                fill={COLORS[i % COLORS.length]}
                radius={[3, 3, 0, 0]}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </Card>

      {/* Climate stats grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {withClimate.map((cd, idx) => {
          if (!cd.climate) return null;
          return (
            <Card
              key={cd.city.name + cd.city.state}
              padding="sm"
              className="animate-fade-in-up"
              style={{ animationDelay: `${idx * 80}ms` }}
            >
              <h4 className="font-heading font-semibold text-sm mb-3">
                {cd.city.name} Climate Stats
              </h4>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-text-secondary text-xs">Sunny Days/yr</p>
                  <p className="font-semibold tabular-nums">{cd.climate.sunny_days}</p>
                </div>
                <div>
                  <p className="text-text-secondary text-xs">Comfort Days/yr</p>
                  <p className="font-semibold tabular-nums">{cd.climate.comfort_days}</p>
                </div>
                <div>
                  <p className="text-text-secondary text-xs">Extreme Heat Days</p>
                  <p className="font-semibold tabular-nums">{cd.climate.extreme_heat_days}</p>
                </div>
                <div>
                  <p className="text-text-secondary text-xs">Freezing Days</p>
                  <p className="font-semibold tabular-nums">{cd.climate.freezing_days}</p>
                </div>
                <div className="col-span-2 pt-1 border-t border-border/50">
                  <p className="text-text-secondary text-xs">Annual Precipitation</p>
                  <p className="font-semibold tabular-nums">{cd.climate.annual_precip_inches}&quot; per year</p>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
