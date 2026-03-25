import type { DemographicsInputs } from '@/types';

export async function fetchDemographics(
  city: string,
  state: string
): Promise<DemographicsInputs | null> {
  try {
    const res = await fetch(
      `/api/demographics?city=${encodeURIComponent(city)}&state=${encodeURIComponent(state)}`
    );
    if (!res.ok) {
      console.error('Demographics API non-OK response', { status: res.status, city, state });
      return null;
    }

    const data = await res.json();
    return processDemographicsData(data);
  } catch (err) {
    console.error('Failed to fetch demographics data', err);
    return null;
  }
}

interface ApiResponse {
  data?: Array<Record<string, unknown>>;
}

function processDemographicsData(raw: {
  income: ApiResponse | null;
  property: ApiResponse | null;
  poverty: ApiResponse | null;
  education: ApiResponse | null;
  population: ApiResponse | null;
  sectors: ApiResponse | null;
}): DemographicsInputs | null {
  try {
    // Extract median income (overall / first entry)
    const incomeEntries = raw.income?.data;
    let median_income = 65000; // fallback
    if (incomeEntries && incomeEntries.length > 0) {
      const val = incomeEntries[0]['Household Income by Race'];
      if (typeof val === 'number') median_income = val;
    }

    // Property value
    const propertyEntries = raw.property?.data;
    let median_property_value = 250000;
    if (propertyEntries && propertyEntries.length > 0) {
      const val = propertyEntries[0]['Property Value'];
      if (typeof val === 'number') median_property_value = val;
    }

    // Poverty rate
    const povertyEntries = raw.poverty?.data;
    let poverty_rate = 12;
    if (povertyEntries && povertyEntries.length > 0) {
      const val = povertyEntries[0]['Poverty Rate'];
      if (typeof val === 'number') poverty_rate = val;
    }

    // Education (bachelor's %)
    const eduEntries = raw.education?.data;
    let bachelors_pct = 30;
    if (eduEntries && eduEntries.length > 0) {
      const val = eduEntries[0]["Bachelor's Degree or Higher"];
      if (typeof val === 'number') bachelors_pct = val;
    }

    // Population
    const popEntries = raw.population?.data;
    let population = 100000;
    if (popEntries && popEntries.length > 0) {
      const val = popEntries[0]['Total Population'];
      if (typeof val === 'number') population = val;
    }

    // Sectors
    const sectorEntries = raw.sectors?.data;
    const top_industries: string[] = [];
    if (sectorEntries && sectorEntries.length > 0) {
      const sorted = [...sectorEntries].sort((a, b) => {
        const aVal = (a['Total Population'] as number) || 0;
        const bVal = (b['Total Population'] as number) || 0;
        return bVal - aVal;
      });
      for (const entry of sorted.slice(0, 5)) {
        const sector = entry['Sector'] as string;
        if (sector) top_industries.push(sector);
      }
    }

    const employment_diversity = Math.min(top_industries.length, 5);

    return {
      median_income,
      median_property_value,
      poverty_rate,
      bachelors_pct,
      population,
      employment_diversity,
      top_industries: top_industries.length > 0
        ? top_industries
        : ['Services', 'Education', 'Healthcare', 'Retail', 'Technology'],
    };
  } catch (err) {
    console.error('Failed to process demographics data', err);
    return null;
  }
}
