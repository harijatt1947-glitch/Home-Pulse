// Small real map with a single pin; draggable when `onMove` is given.
import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';

const pin = L.divIcon({ className: 'pin-host', iconSize: [34, 34], iconAnchor: [17, 34], html: '<div class="drop-pin"></div>' });

function Sync({ lat, lng, onMove }) {
  const map = useMap();
  useEffect(() => {
    map.setView([lat, lng]);
  }, [map, lat, lng]);
  useMapEvents({ click: (e) => onMove?.(e.latlng.lat, e.latlng.lng) });
  return null;
}

export default function PinMap({ lat, lng, onMove, zoom = 14, height = 260 }) {
  return (
    <div className="pinmap" style={{ height }}>
      <MapContainer center={[lat, lng]} zoom={zoom} className="leaflet-fill" scrollWheelZoom={false}>
        <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <Marker
          position={[lat, lng]}
          icon={pin}
          draggable={Boolean(onMove)}
          eventHandlers={{ dragend: (e) => { const p = e.target.getLatLng(); onMove?.(p.lat, p.lng); } }}
        />
        <Sync lat={lat} lng={lng} onMove={onMove} />
      </MapContainer>
    </div>
  );
}
