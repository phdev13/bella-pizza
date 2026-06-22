'use client';

import { useEffect, useRef } from 'react';
import { ExternalLink } from 'lucide-react';

interface DriverMapProps {
  driverLat: number;
  driverLng: number;
  customerLat?: number;
  customerLng?: number;
  storeLat?: number;
  storeLng?: number;
  driverName?: string;
  height?: string;
  showNavigationLink?: boolean;
}

export function DriverMap({
  driverLat,
  driverLng,
  customerLat,
  customerLng,
  storeLat,
  storeLng,
  driverName = 'Entregador',
  height = '280px',
  showNavigationLink = false,
}: DriverMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<unknown>(null);
  const driverMarkerRef = useRef<unknown>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !mapRef.current) return;

    let isMounted = true;

    const initMap = async () => {
      // Dynamic import Leaflet (client-side only)
      const L = (await import('leaflet')).default;

      // Fix default icon paths
      // @ts-expect-error - leaflet icon fix
      delete L.Icon.Default.prototype._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
        iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
        shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      });

      if (!isMounted || !mapRef.current) return;

      // Initialize map
      const map = L.map(mapRef.current, {
        center: [driverLat, driverLng],
        zoom: 15,
        zoomControl: true,
        scrollWheelZoom: false,
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© <a href="https://openstreetmap.org">OpenStreetMap</a>',
        maxZoom: 19,
      }).addTo(map);

      // Driver marker (red)
      const driverIcon = L.divIcon({
        className: '',
        html: `<div style="
          width: 40px; height: 40px;
          background: #dc2626;
          border-radius: 50% 50% 50% 0;
          transform: rotate(-45deg);
          border: 3px solid white;
          box-shadow: 0 2px 8px rgba(0,0,0,0.3);
          display: flex; align-items: center; justify-content: center;
        ">
          <span style="transform: rotate(45deg); font-size: 16px;">🏍️</span>
        </div>`,
        iconSize: [40, 40],
        iconAnchor: [20, 40],
      });

      const driverMarker = L.marker([driverLat, driverLng], { icon: driverIcon })
        .addTo(map)
        .bindPopup(`<b>${driverName}</b><br>Entregador`);

      driverMarkerRef.current = driverMarker;
      mapInstance.current = map;

      // Customer marker (blue) if provided
      if (customerLat && customerLng) {
        const customerIcon = L.divIcon({
          className: '',
          html: `<div style="
            width: 36px; height: 36px;
            background: #2563eb;
            border-radius: 50% 50% 50% 0;
            transform: rotate(-45deg);
            border: 3px solid white;
            box-shadow: 0 2px 8px rgba(0,0,0,0.3);
          ">
            <span style="transform: rotate(45deg); display: block; text-align: center; line-height: 30px; font-size: 14px;">📍</span>
          </div>`,
          iconSize: [36, 36],
          iconAnchor: [18, 36],
        });

        L.marker([customerLat, customerLng], { icon: customerIcon })
          .addTo(map)
          .bindPopup('<b>Destino</b><br>Endereço de entrega');

        // Draw line between driver and customer
        L.polyline([[driverLat, driverLng], [customerLat, customerLng]], {
          color: '#dc2626',
          weight: 3,
          opacity: 0.6,
          dashArray: '8, 6',
        }).addTo(map);

        // Fit bounds to show both markers
        const bounds = L.latLngBounds(
          [[driverLat, driverLng], [customerLat, customerLng]]
        );
        map.fitBounds(bounds, { padding: [40, 40] });
      }
    };

    initMap().catch(console.error);

    return () => {
      isMounted = false;
      if (mapInstance.current) {
        (mapInstance.current as { remove: () => void }).remove();
        mapInstance.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Only initialize once — props updates are handled by the second effect below

  // Update driver marker position without re-initializing map
  useEffect(() => {
    if (!driverMarkerRef.current || !mapInstance.current) return;

    const marker = driverMarkerRef.current as { setLatLng: (pos: [number, number]) => void };
    marker.setLatLng([driverLat, driverLng]);

    const map = mapInstance.current as { setView: (pos: [number, number], zoom?: number, opts?: object) => void; getZoom: () => number };
    map.setView([driverLat, driverLng], map.getZoom(), { animate: true });
  }, [driverLat, driverLng]);

  const googleMapsUrl = customerLat && customerLng
    ? `https://www.google.com/maps/dir/${driverLat},${driverLng}/${customerLat},${customerLng}`
    : `https://www.google.com/maps/?q=${driverLat},${driverLng}`;

  return (
    <div className="relative">
      {/* Leaflet CSS */}
      <link
        rel="stylesheet"
        href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
        crossOrigin=""
      />
      <div
        ref={mapRef}
        style={{ height, width: '100%', zIndex: 1 }}
        className="rounded-inherit"
      />
      {showNavigationLink && (
        <a
          href={googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="absolute bottom-3 right-3 z-10 bg-white border border-gray-200 shadow-md text-gray-700 hover:bg-gray-50 px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
        >
          <ExternalLink size={12} />
          Navegar
        </a>
      )}
    </div>
  );
}
