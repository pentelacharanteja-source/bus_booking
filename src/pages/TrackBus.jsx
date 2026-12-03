import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import {
  CircleMarker,
  MapContainer,
  Marker,
  Polyline,
  Popup,
  TileLayer,
  Tooltip,
  useMap
} from 'react-leaflet';
import {
  Activity,
  Bus,
  Compass,
  Gauge,
  MapPin,
  Navigation,
  Play,
  RotateCcw,
  Square
} from 'lucide-react';
import 'leaflet/dist/leaflet.css';
import Button from '../components/Button.jsx';

const DEMO_BUS = {
  name: 'Ride My Bus Royal Express (AC Sleeper)',
  registration: 'KA-01-AB-4589',
  origin: 'Bengaluru',
  destination: 'Chennai',
  highway: 'NH 44 / NH 48 Express Corridor'
};

// Realistic highway waypoints from Bengaluru (Majestic) to Chennai (CMBT)
const ROUTE_WAYPOINTS = [
  { name: 'Bengaluru (Majestic)', lat: 12.9774, lng: 77.5713 },
  { name: 'Silk Board Junction', lat: 12.9177, lng: 77.6238 },
  { name: 'Electronic City', lat: 12.8452, lng: 77.6602 },
  { name: 'Hosur', lat: 12.7409, lng: 77.8253 },
  { name: 'Shoolagiri', lat: 12.6626, lng: 78.0061 },
  { name: 'Krishnagiri', lat: 12.5186, lng: 78.2137 },
  { name: 'Bargur', lat: 12.5426, lng: 78.3612 },
  { name: 'Vaniyambadi', lat: 12.6819, lng: 78.6186 },
  { name: 'Ambur', lat: 12.7915, lng: 78.7167 },
  { name: 'Pallikonda', lat: 12.9125, lng: 78.9477 },
  { name: 'Vellore', lat: 12.9165, lng: 79.1325 },
  { name: 'Ranipet', lat: 12.9275, lng: 79.333 },
  { name: 'Kanchipuram Bypass', lat: 12.8456, lng: 79.701 },
  { name: 'Sriperumbudur', lat: 12.9675, lng: 79.9419 },
  { name: 'Poonamallee', lat: 13.0473, lng: 80.0945 },
  { name: 'Chennai (CMBT)', lat: 13.0694, lng: 80.2054 }
];

const ROUTE_COORDS = ROUTE_WAYPOINTS.map((p) => [p.lat, p.lng]);

function haversineKm(a, b) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h =
    sinLat * sinLat +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinLng * sinLng;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function buildRouteMetrics(points) {
  const cumulativeKm = [0];
  for (let i = 1; i < points.length; i += 1) {
    cumulativeKm.push(cumulativeKm[i - 1] + haversineKm(points[i - 1], points[i]));
  }
  return {
    cumulativeKm,
    totalKm: cumulativeKm[cumulativeKm.length - 1]
  };
}

const ROUTE_METRICS = buildRouteMetrics(ROUTE_WAYPOINTS);

function interpolateAlongRoute(progress) {
  const clamped = Math.max(0, Math.min(1, progress));
  const targetKm = clamped * ROUTE_METRICS.totalKm;
  const { cumulativeKm } = ROUTE_METRICS;

  for (let i = 1; i < ROUTE_WAYPOINTS.length; i += 1) {
    const startKm = cumulativeKm[i - 1];
    const endKm = cumulativeKm[i];
    if (targetKm <= endKm || i === ROUTE_WAYPOINTS.length - 1) {
      const segLen = endKm - startKm || 1;
      const t = Math.max(0, Math.min(1, (targetKm - startKm) / segLen));
      const p1 = ROUTE_WAYPOINTS[i - 1];
      const p2 = ROUTE_WAYPOINTS[i];
      return {
        lat: p1.lat + (p2.lat - p1.lat) * t,
        lng: p1.lng + (p2.lng - p1.lng) * t,
        traveledKm: targetKm,
        segmentIndex: i,
        nearestStop: t < 0.5 ? p1.name : p2.name,
        nextStop: p2.name
      };
    }
  }

  const first = ROUTE_WAYPOINTS[0];
  return {
    lat: first.lat,
    lng: first.lng,
    traveledKm: 0,
    segmentIndex: 1,
    nearestStop: first.name,
    nextStop: ROUTE_WAYPOINTS[1].name
  };
}

function createBusIcon(isRunning) {
  const busSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 6v6"/><path d="M15 6v6"/><path d="M2 12h19.6"/><path d="M18 18h3s.5-1.7.8-2.8c.1-.4.2-.8.2-1.2 0-.4-.1-.8-.2-1.2l-1.4-5C20.1 6.8 19.1 6 18 6H4a2 2 0 0 0-2 2v10h3"/><circle cx="7" cy="18" r="2"/><path d="M9 18h5"/><circle cx="16" cy="18" r="2"/></svg>`;
  return L.divIcon({
    className: '',
    html: `<div class="bus-pin ${isRunning ? 'live' : ''}">${busSvg}</div>`,
    iconSize: [38, 38],
    iconAnchor: [19, 19],
    popupAnchor: [0, -18]
  });
}

function MapController({ position, isRunning, followBus, fitTrigger }) {
  const map = useMap();
  const hasCenteredStartRef = useRef(false);

  useEffect(() => {
    map.fitBounds(ROUTE_COORDS, { padding: [36, 36] });
    hasCenteredStartRef.current = false;
  }, [map, fitTrigger]);

  useEffect(() => {
    if (!followBus) return;
    if (isRunning && !hasCenteredStartRef.current) {
      hasCenteredStartRef.current = true;
      map.setView([position.lat, position.lng], Math.max(map.getZoom(), 10), {
        animate: false
      });
      return;
    }
    if (isRunning) {
      map.panTo([position.lat, position.lng], { animate: false });
    }
  }, [position.lat, position.lng, isRunning, followBus, map]);

  return null;
}

export default function TrackBus() {
  const [progress, setProgress] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [followBus, setFollowBus] = useState(true);
  const [speedKmh, setSpeedKmh] = useState(0);
  const [lastUpdated, setLastUpdated] = useState(() => new Date());
  const [fitTrigger, setFitTrigger] = useState(0);

  const tickRef = useRef(0);

  const current = useMemo(() => interpolateAlongRoute(progress), [progress]);
  const busIcon = useMemo(() => createBusIcon(isRunning), [isRunning]);

  const traveledCoords = useMemo(() => {
    const passed = ROUTE_COORDS.slice(0, current.segmentIndex);
    return [...passed, [current.lat, current.lng]];
  }, [current]);

  useEffect(() => {
    if (!isRunning) return undefined;

    // Complete the 345 km corridor in ~30 seconds for a crisp live presentation
    const STEP_MS = 100;
    const PROGRESS_PER_TICK = 1 / 300;

    const timer = setInterval(() => {
      tickRef.current += 1;
      setLastUpdated(new Date());
      setProgress((prev) => Math.min(1, prev + PROGRESS_PER_TICK));

      // Smooth simulated highway cruising speed between 62 and 74 km/h
      const simulatedSpeed = Math.round(
        68 + Math.sin(tickRef.current * 0.25) * 4 + Math.cos(tickRef.current * 0.13) * 2
      );
      setSpeedKmh(simulatedSpeed);
    }, STEP_MS);

    return () => clearInterval(timer);
  }, [isRunning]);

  useEffect(() => {
    if (progress >= 1 && isRunning) {
      setIsRunning(false);
      setSpeedKmh(0);
    }
  }, [progress, isRunning]);

  const handleStart = () => {
    if (progress >= 1) {
      setProgress(0);
      tickRef.current = 0;
    }
    setHasStarted(true);
    setFollowBus(true);
    setSpeedKmh(66);
    setLastUpdated(new Date());
    setIsRunning(true);
  };

  const handleStop = () => {
    setIsRunning(false);
    setSpeedKmh(0);
    setLastUpdated(new Date());
  };

  const handleReset = () => {
    setIsRunning(false);
    setHasStarted(false);
    setProgress(0);
    setSpeedKmh(0);
    tickRef.current = 0;
    setLastUpdated(new Date());
    setFitTrigger((n) => n + 1);
  };

  const isArrived = progress >= 1;
  let gpsStatusLabel = 'Ready to Start';
  let statusVariant = 'ready';
  if (isRunning) {
    gpsStatusLabel = 'Active – Live Simulated GPS';
    statusVariant = 'live';
  } else if (isArrived) {
    gpsStatusLabel = 'Arrived at Chennai (CMBT)';
    statusVariant = 'ready';
  } else if (hasStarted) {
    gpsStatusLabel = 'Stopped – Demo Paused';
    statusVariant = 'stopped';
  }

  const pct = Math.round(progress * 100);
  const remainingKm = Math.max(0, ROUTE_METRICS.totalKm - current.traveledKm);

  return (
    <div className="tracking-page">
      <div className="track-head">
        <div>
          <span className="demo-pill">
            <Activity size={14} /> SIMULATED GPS DEMO
          </span>
          <h2 style={{ marginTop: 10, marginBottom: 4 }}>Live Bus Tracking Demo</h2>
          <p className="muted" style={{ margin: 0 }}>
            Real-time OpenStreetMap route simulation from {DEMO_BUS.origin} to{' '}
            {DEMO_BUS.destination} ({Math.round(ROUTE_METRICS.totalKm)} km · {DEMO_BUS.highway}).
          </p>
        </div>

        <div className="row">
          <Button onClick={handleStart} disabled={isRunning}>
            <Play size={16} /> {isArrived ? 'Restart Demo' : hasStarted && !isRunning ? 'Resume Demo' : 'Start Demo'}
          </Button>
          <Button variant="danger" onClick={handleStop} disabled={!isRunning}>
            <Square size={16} /> Stop Demo
          </Button>
          <Button variant="ghost" onClick={handleReset} disabled={!hasStarted && progress === 0}>
            <RotateCcw size={16} /> Reset
          </Button>
        </div>
      </div>

      <div className="track-grid">
        <div className="card" style={{ marginBottom: 0 }}>
          <div className="row between" style={{ marginBottom: 12 }}>
            <div>
              <h3 style={{ marginBottom: 2 }}>
                {DEMO_BUS.origin} → {DEMO_BUS.destination}
              </h3>
              <span className="muted" style={{ fontSize: '.9rem' }}>
                Current Sector: <b>{current.nearestStop}</b>
                {!isArrived && ` · Next: ${current.nextStop}`}
              </span>
            </div>

            <label
              className="row"
              style={{ gap: 6, fontSize: '.88rem', cursor: 'pointer', userSelect: 'none' }}
            >
              <input
                type="checkbox"
                checked={followBus}
                onChange={(e) => setFollowBus(e.target.checked)}
                style={{ width: 'auto', margin: 0 }}
              />
              Auto-follow bus
            </label>
          </div>

          <div className="track-map-wrap">
            <MapContainer
              center={[12.88, 78.88]}
              zoom={7}
              style={{ height: '100%', width: '100%' }}
              scrollWheelZoom={true}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              <MapController
                position={current}
                isRunning={isRunning}
                followBus={followBus}
                fitTrigger={fitTrigger}
              />

              {/* Full planned route */}
              <Polyline
                positions={ROUTE_COORDS}
                pathOptions={{
                  color: '#b66c79',
                  weight: 4,
                  opacity: 0.65,
                  dashArray: '8 8'
                }}
              />

              {/* Completed route segment */}
              <Polyline
                positions={traveledCoords}
                pathOptions={{
                  color: '#70283c',
                  weight: 5,
                  opacity: 0.95
                }}
              />

              {/* Origin marker */}
              <CircleMarker
                center={[ROUTE_WAYPOINTS[0].lat, ROUTE_WAYPOINTS[0].lng]}
                radius={7}
                pathOptions={{
                  color: '#ffffff',
                  fillColor: '#2e7d4f',
                  fillOpacity: 1,
                  weight: 2
                }}
              >
                <Tooltip direction="top" offset={[0, -6]}>
                  Origin: {ROUTE_WAYPOINTS[0].name}
                </Tooltip>
              </CircleMarker>

              {/* Destination marker */}
              <CircleMarker
                center={[
                  ROUTE_WAYPOINTS[ROUTE_WAYPOINTS.length - 1].lat,
                  ROUTE_WAYPOINTS[ROUTE_WAYPOINTS.length - 1].lng
                ]}
                radius={7}
                pathOptions={{
                  color: '#ffffff',
                  fillColor: '#35101d',
                  fillOpacity: 1,
                  weight: 2
                }}
              >
                <Tooltip direction="top" offset={[0, -6]}>
                  Destination: {ROUTE_WAYPOINTS[ROUTE_WAYPOINTS.length - 1].name}
                </Tooltip>
              </CircleMarker>

              {/* Moving simulated bus marker */}
              <Marker position={[current.lat, current.lng]} icon={busIcon}>
                <Popup>
                  <b>{DEMO_BUS.name}</b>
                  <br />
                  Reg: {DEMO_BUS.registration}
                  <br />
                  Speed: {speedKmh} km/h
                  <br />
                  Near: {current.nearestStop}
                  <br />
                  <small>SIMULATED GPS DEMO</small>
                </Popup>
              </Marker>
            </MapContainer>
          </div>

          <div className="row between muted" style={{ marginTop: 12, fontSize: '.85rem' }}>
            <span>Map data &copy; OpenStreetMap contributors</span>
            <span>Last simulated ping: {lastUpdated.toLocaleTimeString()}</span>
          </div>
        </div>

        <aside className="card" style={{ marginBottom: 0 }}>
          <div className="row between" style={{ marginBottom: 10 }}>
            <span className="tag" style={{ margin: 0, fontWeight: 700, color: 'var(--wine)' }}>
              SIMULATED GPS DEMO
            </span>
            <span className={`status-badge ${statusVariant}`}>
              <span className="pulse-dot" />
              {gpsStatusLabel}
            </span>
          </div>

          <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <Bus size={20} color="var(--wine)" />
            {DEMO_BUS.name}
          </h3>
          <p className="muted" style={{ margin: '0 0 12px', fontSize: '.92rem' }}>
            Registration No: <b style={{ color: 'var(--text)' }}>{DEMO_BUS.registration}</b>
          </p>

          <div style={{ marginBottom: 14 }}>
            <div className="row between" style={{ fontSize: '.86rem', marginBottom: 6 }}>
              <span>Route Progress ({pct}%)</span>
              <span className="muted">
                {current.traveledKm.toFixed(1)} / {ROUTE_METRICS.totalKm.toFixed(1)} km
              </span>
            </div>
            <div className="bar">
              <i style={{ width: `${pct}%`, transition: 'width .15s linear' }} />
            </div>
          </div>

          <div className="telemetry-grid">
            <div className="stat-box">
              <div className="stat-label" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <Gauge size={13} /> Simulated Speed
              </div>
              <div className="stat-value">{speedKmh} km/h</div>
            </div>

            <div className="stat-box">
              <div className="stat-label" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <Navigation size={13} /> Distance Left
              </div>
              <div className="stat-value">{remainingKm.toFixed(1)} km</div>
            </div>

            <div className="stat-box">
              <div className="stat-label" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <Compass size={13} /> Latitude
              </div>
              <div className="stat-value">{current.lat.toFixed(4)}° N</div>
            </div>

            <div className="stat-box">
              <div className="stat-label" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <Compass size={13} /> Longitude
              </div>
              <div className="stat-value">{current.lng.toFixed(4)}° E</div>
            </div>
          </div>

          <div className="stat-box" style={{ marginTop: 10 }}>
            <div className="stat-label" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <MapPin size={13} /> Active Route &amp; Waypoint
            </div>
            <div className="stat-value" style={{ fontSize: '.92rem' }}>
              {DEMO_BUS.origin} → {DEMO_BUS.destination}
            </div>
            <div className="muted" style={{ fontSize: '.84rem', marginTop: 2 }}>
              Passing: {current.nearestStop}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
