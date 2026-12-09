import 'leaflet/dist/leaflet.css';
import { MapContainer, Marker, TileLayer } from 'react-leaflet';
import { MAP, type Site } from '@ph/shared';
import { pinIcon } from '../../lib/mapPins';

/** Small, non-interactive map preview for the home page (loaded lazily with Leaflet). */
export default function MiniMap({ sites }: { sites: Site[] }) {
  const located = sites.filter((s) => s.latitude != null && s.longitude != null);
  return (
    <MapContainer
      center={MAP.center}
      zoom={8}
      className="size-full"
      zoomControl={false}
      dragging={false}
      scrollWheelZoom={false}
      doubleClickZoom={false}
      touchZoom={false}
      keyboard={false}
      boxZoom={false}
      attributionControl
    >
      <TileLayer url={MAP.tileUrl} attribution={MAP.attribution} subdomains="abcd" />
      {located.map((s) => (
        <Marker key={s.slug} position={[s.latitude!, s.longitude!]} icon={pinIcon(s.category)} interactive={false} />
      ))}
    </MapContainer>
  );
}
