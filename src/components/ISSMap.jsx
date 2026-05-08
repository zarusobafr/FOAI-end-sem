import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import { useEffect, useMemo } from 'react';
import L from 'leaflet';
import { useDashboard } from '../context/DashboardContext';
import { useTheme } from '../context/ThemeContext';
import { MAP_TILE_DARK, MAP_TILE_LIGHT, MAP_ATTRIBUTION } from '../constants';
import { formatTime } from '../utils/helpers';

// Fix Leaflet default icon path issue with Vite
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl:       'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl:     'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Custom ISS marker icon
const issIcon = L.divIcon({
  html: `
    <div style="
      position: relative;
      width: 48px; height: 48px;
      display: flex; align-items: center; justify-content: center;
    ">
      <div style="
        position: absolute; inset: 0;
        border-radius: 50%;
        background: rgba(99,102,241,0.25);
        animation: pulse 2s ease-in-out infinite;
      "></div>
      <div style="
        position: absolute; inset: 8px;
        border-radius: 50%;
        background: rgba(99,102,241,0.4);
      "></div>
      <span style="font-size: 22px; position: relative; z-index: 1;">🛸</span>
    </div>
  `,
  className: '',
  iconSize:   [48, 48],
  iconAnchor: [24, 24],
  popupAnchor:[0, -24],
});

// Path marker icon (small dot)
const pathDotIcon = (idx, total) => L.divIcon({
  html: `<div style="
    width: 8px; height: 8px; border-radius: 50%;
    background: rgba(99,102,241,${0.3 + (idx / total) * 0.7});
    border: 1px solid rgba(99,102,241,0.8);
  "></div>`,
  className:  '',
  iconSize:   [8, 8],
  iconAnchor: [4, 4],
});

// Component to recenter map on ISS
function MapRecenter({ lat, lon }) {
  const map = useMap();
  useEffect(() => {
    if (lat && lon) map.setView([lat, lon], map.getZoom(), { animate: true });
  }, [lat, lon, map]);
  return null;
}

export default function ISSMap({ issData }) {
  const { positions } = useDashboard();
  const { theme }     = useTheme();

  const pathCoords = useMemo(
    () => positions.map((p) => [p.lat, p.lon]),
    [positions]
  );

  const center = issData ? [issData.lat, issData.lon] : [0, 0];
  const tile   = theme === 'dark' ? MAP_TILE_DARK : MAP_TILE_LIGHT;

  return (
    <div className="relative h-full w-full overflow-hidden rounded-2xl">
      <MapContainer
        center={center}
        zoom={3}
        style={{ height: '100%', width: '100%' }}
        zoomControl={false}
        attributionControl={false}
        className="rounded-2xl"
      >
        <TileLayer url={tile} attribution={MAP_ATTRIBUTION} />

        {issData && (
          <>
            <MapRecenter lat={issData.lat} lon={issData.lon} />
            <Marker position={[issData.lat, issData.lon]} icon={issIcon}>
              <Popup className="iss-popup">
                <div className="space-y-1 text-sm">
                  <p className="font-bold text-indigo-600">🛸 ISS Current Position</p>
                  <p>📍 {issData.location || 'Open Ocean'}</p>
                  <p>🌐 {issData.lat?.toFixed(4)}°, {issData.lon?.toFixed(4)}°</p>
                  {issData.altitude && <p>⬆️ Alt: {issData.altitude.toFixed(1)} km</p>}
                  {issData.speed && <p>⚡ Speed: {issData.speed.toLocaleString()} km/h</p>}
                  <p>🕐 {formatTime(issData.timestamp)}</p>
                </div>
              </Popup>
            </Marker>
          </>
        )}

        {/* Path trajectory */}
        {pathCoords.length > 1 && (
          <Polyline
            positions={pathCoords}
            color="#6366f1"
            weight={2}
            opacity={0.7}
            dashArray="6 4"
          />
        )}

        {/* Path position dots with tooltips */}
        {positions.map((pos, idx) => (
          <Marker
            key={`${pos.timestamp}-${idx}`}
            position={[pos.lat, pos.lon]}
            icon={pathDotIcon(idx, positions.length)}
          >
            <Popup>
              <div className="text-xs space-y-0.5">
                <p className="font-semibold">Position #{idx + 1}</p>
                <p>{pos.lat?.toFixed(3)}°, {pos.lon?.toFixed(3)}°</p>
                {pos.speed && <p>⚡ {pos.speed.toLocaleString()} km/h</p>}
                <p>🕐 {formatTime(pos.timestamp)}</p>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {/* Overlay badge */}
      <div className="absolute bottom-3 left-3 z-[400] rounded-lg bg-gray-900/80 px-2 py-1 text-xs font-mono text-white backdrop-blur-sm">
        {positions.length} tracked positions
      </div>
    </div>
  );
}
