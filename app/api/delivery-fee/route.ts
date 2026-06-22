import { NextResponse } from 'next/server';

export const runtime = 'edge';

// Store location (read from environment — fallback to São Paulo center)
const STORE_LAT = parseFloat(process.env.NEXT_PUBLIC_DEFAULT_STORE_LAT || '-23.5505');
const STORE_LNG = parseFloat(process.env.NEXT_PUBLIC_DEFAULT_STORE_LNG || '-46.6333');

// Haversine distance calculation (km)
function haversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { cep, street, number, neighborhood, city = 'São Paulo', state = 'SP', lat, lng } = body;

    if (!cep && !street) {
      return NextResponse.json({ fee: 5.90, warning: 'Endereço incompleto' });
    }

    // If coordinates are provided (from geocoded address), use haversine directly
    if (lat && lng && typeof lat === 'number' && typeof lng === 'number') {
      const distanceKm = haversineDistance(STORE_LAT, STORE_LNG, lat, lng);
      const fee = Math.max(5.0, 3.0 + distanceKm * 1.5);
      return NextResponse.json({ fee: parseFloat(fee.toFixed(2)), distanceKm });
    }

    // Try Google Maps Distance Matrix if key available
    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
    if (apiKey && apiKey.length > 10 && !apiKey.includes('SUA_CHAVE') && !apiKey.includes('YOUR_KEY')) {
      try {
        const destinationAddress = `${street}, ${number}, ${neighborhood}, ${city} - ${state}, ${cep}`;
        const originCoords = `${STORE_LAT},${STORE_LNG}`;
        const url = `https://maps.googleapis.com/maps/api/distancematrix/json?origins=${originCoords}&destinations=${encodeURIComponent(destinationAddress)}&key=${apiKey}&language=pt-BR&units=metric`;

        const response = await fetch(url);
        const data = await response.json();

        if (data.status === 'OK' && data.rows[0]?.elements[0]?.status === 'OK') {
          const distanceMeters = data.rows[0].elements[0].distance.value;
          const distanceKm = distanceMeters / 1000;
          const fee = Math.max(5.0, 3.0 + distanceKm * 1.5);
          return NextResponse.json({ fee: parseFloat(fee.toFixed(2)), distanceKm });
        }
      } catch (apiErr) {
        console.warn('Google Maps API failed, using CEP fallback:', apiErr);
      }
    }

    // CEP-based fallback: extract first digits to estimate zone
    const cleanCep = (cep || '').replace(/\D/g, '');
    if (cleanCep.length >= 5) {
      // Brazilian CEP zones as rough distance proxy (1–12 km)
      const zone = parseInt(cleanCep.slice(0, 5)) % 12 + 1;
      const fee = Math.max(5.0, 3.0 + zone * 1.5);
      return NextResponse.json({ fee: parseFloat(fee.toFixed(2)), distanceKm: zone, estimated: true });
    }

    // Default fee
    return NextResponse.json({ fee: 7.90, estimated: true });
  } catch (err) {
    console.error('Delivery fee error:', err);
    return NextResponse.json({ fee: 9.90, warning: 'Erro interno' }, { status: 500 });
  }
}
