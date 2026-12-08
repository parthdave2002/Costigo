import L from 'leaflet';
import { useEffect } from 'react';
import { MapContainer, Marker, Polyline, Popup, TileLayer, useMap } from 'react-leaflet';
import type { Trip } from '@/types';

export const DAY_COLORS = ['#0F7C77', '#E8604C', '#DB9712', '#5B6CFF', '#8A4FBF', '#2E9E4F', '#D6458B'];
export const dayColor = (day: number) => DAY_COLORS[(day - 1) % DAY_COLORS.length];

const pin = (label: string, color: string) =>
  L.divIcon({ className: '', html: `<span class="pin" style="background:${color}">${label}</span>`, iconSize: [28, 28], iconAnchor: [14, 14], popupAnchor: [0, -14] });

function Fit({ points }: { points: [number, number][] }) {
  const map = useMap();
  const key = points.map((p) => p.join(',')).join('|');
  useEffect(() => {
    if (points.length) map.fitBounds(L.latLngBounds(points), { padding: [40, 40], maxZoom: 13 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, map]);
  return null;
}

export default function TripMap({ trip, selectedDay }: { trip: Trip; selectedDay: number | null }) {
  const visible = trip.days.filter((d) => selectedDay === null || d.day === selectedDay);
  const hotel: [number, number] = [trip.hotel.lat, trip.hotel.lng];
  const points: [number, number][] = [hotel, ...visible.flatMap((d) => d.activities.map((a) => [a.lat, a.lng] as [number, number]))];

  return (
    <MapContainer center={hotel} zoom={11} scrollWheelZoom={false} className="h-full w-full" aria-label="Trip map">
      <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      <Fit points={points} />
      <Marker position={hotel} icon={pin('H', '#12263F')}>
        <Popup><strong>{trip.hotel.name}</strong><br />Your stay in {trip.hotel.area}</Popup>
      </Marker>
      {visible.map((d) => (
        <span key={d.day}>
          {d.activities.length > 1 && (
            <Polyline positions={d.activities.map((a) => [a.lat, a.lng] as [number, number])} pathOptions={{ color: dayColor(d.day), weight: 3, dashArray: '6 8', opacity: 0.8 }} />
          )}
          {d.activities.map((a, i) => (
            <Marker key={a.placeId} position={[a.lat, a.lng]} icon={pin(`${d.day}.${i + 1}`, dayColor(d.day))}>
              <Popup><strong>{a.name}</strong><br />Day {d.day}, {a.slot}</Popup>
            </Marker>
          ))}
        </span>
      ))}
    </MapContainer>
  );
}
