import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Alert, AlertDescription } from '@/components/ui/alert';
import type { Model } from '@/features/field/shared';

type Mission = Model<'MissionView'>;

export default function MissionMap({ mission }: { mission: Mission }) {
  const target = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const layer = useRef<L.LayerGroup | null>(null);
  const fitted = useRef<{ destination: L.LatLngTuple; hasPosition: boolean } | null>(null);
  const [tilesFailed, setTilesFailed] = useState(false);

  useEffect(() => {
    if (!target.current) return;
    const live = L.map(target.current, { scrollWheelZoom: false }).setView([0, 0], 2);
    map.current = live;
    layer.current = L.layerGroup().addTo(live);
    const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(live);
    tiles.on('tileerror', () => setTilesFailed(true));
    return () => { live.remove(); map.current = null; layer.current = null; fitted.current = null; };
  }, []);

  useEffect(() => {
    if (!map.current || !layer.current) return;
    const dest: L.LatLngTuple = [mission.destination.latitude, mission.destination.longitude];
    const trace = mission.path.map(point => [point.latitude, point.longitude] as L.LatLngTuple);
    const current = trace.at(-1);
    const label = document.createElement('span');
    label.textContent = 'Destination: ' + mission.destination.name;
    layer.current.clearLayers();
    L.circleMarker(dest, { radius: 9, color: '#fbbf24', fillOpacity: .85 }).bindTooltip(label, { permanent: true, direction: 'top' }).addTo(layer.current);
    if (trace.length > 1) L.polyline(trace, { color: '#16a34a', weight: 4 }).addTo(layer.current);
    if (current) L.circleMarker(current, { radius: 7, color: '#15803d', fillColor: '#22c55e', fillOpacity: .9 })
      .bindTooltip('Latest mission position').addTo(layer.current);
    const previous = fitted.current;
    const hasPosition = current !== undefined;
    if (!previous || previous.hasPosition !== hasPosition || previous.destination[0] !== dest[0] || previous.destination[1] !== dest[1]) {
      map.current.fitBounds(L.latLngBounds([dest, ...trace]), { padding: [32, 32], maxZoom: 15 });
      fitted.current = { destination: dest, hasPosition };
    }
  }, [mission]);

  return <>
    {tilesFailed && <Alert><AlertDescription>Map tiles are unavailable. Stored positions and the destination are still visible.</AlertDescription></Alert>}
    <div ref={target} className="isolate h-72 w-full rounded-lg sm:h-88" role="region" aria-label="Mission map and recorded path" />
  </>;
}
