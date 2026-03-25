'use client';

import type { CityData } from '@/types';
import { Card } from '@/components/ui/Card';
import { formatNumber, formatCurrency, formatPercent } from '@/lib/utils';

interface DemographicsPanelProps {
  cityData: CityData[];
}

export function DemographicsPanel({ cityData }: DemographicsPanelProps) {
  const withDemographics = cityData.filter((cd) => cd.demographics !== null);
  if (withDemographics.length === 0) {
    return (
      <Card>
        <div className="text-center py-10">
          <p className="text-text-secondary">Demographic data temporarily unavailable.</p>
        </div>
      </Card>
    );
  }

  const metrics: {
    label: string;
    getValue: (d: CityData) => string;
    getRaw: (d: CityData) => number;
    higherIsBetter: boolean;
  }[] = [
    {
      label: 'Population',
      getValue: (d) => (d.demographics ? formatNumber(d.demographics.population) : '—'),
      getRaw: (d) => d.demographics?.population ?? 0,
      higherIsBetter: true,
    },
    {
      label: 'Median Income',
      getValue: (d) => (d.demographics ? formatCurrency(d.demographics.median_income) : '—'),
      getRaw: (d) => d.demographics?.median_income ?? 0,
      higherIsBetter: true,
    },
    {
      label: 'Median Property Value',
      getValue: (d) => (d.demographics ? formatCurrency(d.demographics.median_property_value) : '—'),
      getRaw: (d) => d.demographics?.median_property_value ?? 0,
      higherIsBetter: false,
    },
    {
      label: 'Poverty Rate',
      getValue: (d) => (d.demographics ? formatPercent(d.demographics.poverty_rate) : '—'),
      getRaw: (d) => d.demographics?.poverty_rate ?? 0,
      higherIsBetter: false,
    },
    {
      label: "Bachelor's Degree+",
      getValue: (d) => (d.demographics ? formatPercent(d.demographics.bachelors_pct) : '—'),
      getRaw: (d) => d.demographics?.bachelors_pct ?? 0,
      higherIsBetter: true,
    },
    {
      label: 'Income-to-Home Ratio',
      getValue: (d) => {
        if (!d.demographics || d.demographics.median_income === 0) return '—';
        const ratio = d.demographics.median_property_value / d.demographics.median_income;
        return ratio.toFixed(1) + 'x';
      },
      getRaw: (d) => {
        if (!d.demographics || d.demographics.median_income === 0) return 0;
        return d.demographics.median_property_value / d.demographics.median_income;
      },
      higherIsBetter: false,
    },
  ];

  return (
    <Card className="animate-fade-in-up">
      <h3 className="font-heading font-semibold text-base mb-1">Demographics Comparison</h3>
      <p className="text-text-secondary text-sm mb-4">US Census data via Data USA</p>
      <div className="overflow-x-auto -mx-5">
        <table className="w-full text-sm min-w-[400px]">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left py-2.5 pl-5 pr-4 text-text-secondary text-xs font-semibold uppercase tracking-wider">Metric</th>
              {cityData.map((cd) => (
                <th
                  key={cd.city.name + cd.city.state}
                  className="text-right py-2.5 px-4 text-text-secondary text-xs font-semibold uppercase tracking-wider"
                >
                  {cd.city.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {metrics.map((metric) => {
              const rawValues = cityData.map(metric.getRaw);
              const bestVal = metric.higherIsBetter
                ? Math.max(...rawValues)
                : Math.min(...rawValues);

              return (
                <tr key={metric.label} className="border-b border-border/40 hover:bg-bg/50 transition-colors duration-fast">
                  <td className="py-3 pl-5 pr-4 text-text-primary font-medium">
                    {metric.label}
                  </td>
                  {cityData.map((cd, i) => {
                    const isBest = rawValues[i] === bestVal && cd.demographics !== null;
                    return (
                      <td
                        key={cd.city.name + cd.city.state}
                        className={`text-right py-3 px-4 tabular-nums ${
                          isBest ? 'text-success font-semibold' : 'text-text-primary'
                        }`}
                      >
                        {metric.getValue(cd)}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Top industries */}
      <div className="mt-6 pt-4 border-t border-border/50 grid grid-cols-1 sm:grid-cols-2 gap-6">
        {withDemographics.map((cd) => {
          if (!cd.demographics) return null;
          return (
            <div key={cd.city.name + cd.city.state}>
              <h4 className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-2">
                {cd.city.name} Top Industries
              </h4>
              <ul className="text-sm text-text-primary space-y-1">
                {cd.demographics.top_industries.map((ind, i) => (
                  <li key={ind} className="flex items-baseline gap-2">
                    <span className="text-text-secondary text-xs tabular-nums">{i + 1}.</span>
                    <span>{ind}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
