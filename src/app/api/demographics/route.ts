import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const city = request.nextUrl.searchParams.get('city');
  const state = request.nextUrl.searchParams.get('state');

  if (!city || !state) {
    return NextResponse.json({ error: 'Missing city/state parameters' }, { status: 400 });
  }

  try {
    // Step 1: Find geo ID
    const searchUrl = `https://datausa.io/api/search?q=${encodeURIComponent(city + ' ' + state)}&limit=1`;
    const searchRes = await fetch(searchUrl);
    if (!searchRes.ok) {
      return NextResponse.json({ error: 'Demographics search API unavailable' }, { status: 502 });
    }

    const searchData = await searchRes.json();
    const results = searchData.results;
    if (!results || results.length === 0) {
      return NextResponse.json({ error: 'City not found in demographics database' }, { status: 404 });
    }

    const geoId = results[0].id;

    // Step 2: Fetch metrics in parallel
    const baseUrl = 'https://datausa.io/api/data';
    const [incomeRes, propertyRes, povertyRes, educationRes, populationRes, sectorRes] =
      await Promise.all([
        fetch(`${baseUrl}?Geography=${geoId}&measure=Household Income by Race&drilldowns=Race&Year=latest`),
        fetch(`${baseUrl}?Geography=${geoId}&measure=Property Value&Year=latest`),
        fetch(`${baseUrl}?Geography=${geoId}&measure=Poverty Rate&Year=latest`),
        fetch(`${baseUrl}?Geography=${geoId}&measure=Bachelor's Degree or Higher&Year=latest`),
        fetch(`${baseUrl}?Geography=${geoId}&measure=Total Population&Year=latest`),
        fetch(`${baseUrl}?Geography=${geoId}&measure=Total Population&drilldowns=Sector&Year=latest`),
      ]);

    const [incomeData, propertyData, povertyData, educationData, populationData, sectorData] =
      await Promise.all([
        incomeRes.ok ? incomeRes.json() : null,
        propertyRes.ok ? propertyRes.json() : null,
        povertyRes.ok ? povertyRes.json() : null,
        educationRes.ok ? educationRes.json() : null,
        populationRes.ok ? populationRes.json() : null,
        sectorRes.ok ? sectorRes.json() : null,
      ]);

    const result = {
      geoId,
      income: incomeData,
      property: propertyData,
      poverty: povertyData,
      education: educationData,
      population: populationData,
      sectors: sectorData,
    };

    return NextResponse.json(result, {
      headers: { 'Cache-Control': 'public, max-age=604800, s-maxage=604800' },
    });
  } catch (err) {
    console.error('Demographics API error:', err);
    return NextResponse.json({ error: 'Failed to fetch demographics data' }, { status: 500 });
  }
}
