import type { City } from '@/types';

export async function geocodeCity(query: string): Promise<City | null> {
  try {
    const res = await fetch(`/api/geocode?q=${encodeURIComponent(query)}`);
    if (!res.ok) {
      const body = await res.json().catch(() => null);
      console.error('Geocode API non-OK response', { status: res.status, query, body });
      return null;
    }

    const data = await res.json();
    return {
      name: data.name,
      state: data.state,
      lat: data.lat,
      lng: data.lng,
    };
  } catch (err) {
    console.error('Failed to geocode city', err);
    return null;
  }
}
