import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMap } from 'react-leaflet';
import L from 'leaflet';

const pin = (shop, active) =>
  L.divIcon({
    className: '',
    html: `<div class="pin${active ? ' sel' : ''}"><span>${shop.avgRating ? shop.avgRating.toFixed(1) : '☕'}</span></div>`,
    iconSize: [38, 46],
    iconAnchor: [19, 44],
  });

function Fit({ shops, selected, userPos }) {
  const map = useMap();
  useEffect(() => { setTimeout(() => map.invalidateSize(), 50); }, [map]);
  useEffect(() => {
    const pts = shops.map((s) => [s.location.coordinates[1], s.location.coordinates[0]]);
    if (userPos) pts.push([userPos.lat, userPos.lng]);
    if (pts.length) map.fitBounds(pts, { padding: [50, 50], maxZoom: 15 });
  }, [shops, userPos, map]);
  useEffect(() => {
    const s = shops.find((x) => x._id === selected);
    if (s) map.flyTo([s.location.coordinates[1], s.location.coordinates[0]], Math.max(map.getZoom(), 15), { duration: 0.6 });
  }, [selected]); // eslint-disable-line
  return null;
}

export default function ShopMap({ shops, selected, onSelect, userPos }) {
  return (
    <MapContainer center={[20.59, 78.96]} zoom={5} scrollWheelZoom className="map">
      <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      <Fit shops={shops} selected={selected} userPos={userPos} />
      {shops.map((s) => (
        <Marker key={s._id + (s._id === selected)} position={[s.location.coordinates[1], s.location.coordinates[0]]}
          icon={pin(s, s._id === selected)} eventHandlers={{ click: () => onSelect(s._id) }} />
      ))}
      {userPos && <Marker position={[userPos.lat, userPos.lng]} icon={L.divIcon({ className: '', html: '<div class="me"></div>', iconSize: [18, 18] })} />}
    </MapContainer>
  );
}
