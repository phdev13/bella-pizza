// ============================================================
// BELLA PIZZA — Configuration Helper
// Centralizes reading and validation of all environment variables
// ============================================================

const required = (key: string): string => {
  const val = process.env[key];
  if (!val) {
    const msg = `[Config] Missing required environment variable: ${key}`;
    if (typeof window !== 'undefined') {
      console.error(msg);
    } else {
      console.error(msg);
    }
  }
  return val || '';
};

const optional = (key: string, defaultValue = ''): string => {
  return process.env[key] || defaultValue;
};

export const config = {
  app: {
    url: optional('NEXT_PUBLIC_APP_URL', 'http://localhost:3000'),
    name: optional('NEXT_PUBLIC_STORE_NAME', 'Bella Pizza'),
    phone: optional('NEXT_PUBLIC_STORE_PHONE', ''),
    address: optional('NEXT_PUBLIC_STORE_ADDRESS', ''),
  },
  store: {
    lat: parseFloat(optional('NEXT_PUBLIC_DEFAULT_STORE_LAT', '-23.5505')),
    lng: parseFloat(optional('NEXT_PUBLIC_DEFAULT_STORE_LNG', '-46.6333')),
  },
  maps: {
    provider: optional('NEXT_PUBLIC_MAP_PROVIDER', 'leaflet'),
    googleMapsApiKey: optional('NEXT_PUBLIC_GOOGLE_MAPS_API_KEY', ''),
    mapboxToken: optional('NEXT_PUBLIC_MAPBOX_TOKEN', ''),
    hasGoogleMaps: () => {
      const key = optional('NEXT_PUBLIC_GOOGLE_MAPS_API_KEY', '');
      return key.length > 10 && !key.includes('SUA_CHAVE') && !key.includes('YOUR_KEY');
    },
  },
  seed: {
    token: optional('SEED_SECRET_TOKEN', 'bella-pizza-seed-dev'),
  },
} as const;

export default config;
