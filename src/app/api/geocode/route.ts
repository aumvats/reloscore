import { NextRequest, NextResponse } from 'next/server';

const cache = new Map<string, { lat: number; lng: number; name: string; state: string }>();
let lastCallTime = 0;

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get('q');
  if (!q) {
    return NextResponse.json({ error: 'Missing query parameter "q"' }, { status: 400 });
  }

  const cacheKey = q.toLowerCase().trim();
  if (cache.has(cacheKey)) {
    return NextResponse.json(cache.get(cacheKey));
  }

  // Rate limit: 1 req/sec
  const now = Date.now();
  const wait = Math.max(0, 1000 - (now - lastCallTime));
  if (wait > 0) {
    await new Promise((resolve) => setTimeout(resolve, wait));
  }
  lastCallTime = Date.now();

  try {
    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&countrycodes=us&format=json&limit=1&addressdetails=1`;
    const res = await fetch(url, {
      headers: { 'User-Agent': 'ReloScore/1.0 (contact@reloscore.com)' },
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: 'Geocoding service unavailable' },
        { status: 502 }
      );
    }

    const data = await res.json();
    if (!data.length) {
      return NextResponse.json(
        { error: "City not found. Try adding the state (e.g., 'Portland, OR')" },
        { status: 404 }
      );
    }

    const result = {
      lat: parseFloat(data[0].lat),
      lng: parseFloat(data[0].lon),
      name: data[0].address?.city || data[0].address?.town || data[0].name || q,
      state: data[0].address?.state || '',
    };

    cache.set(cacheKey, result);
    return NextResponse.json(result);
  } catch (err) {
    console.error('Geocode error:', err);
    return NextResponse.json(
      { error: 'Geocoding failed. Please try again.' },
      { status: 500 }
    );
  }
}
