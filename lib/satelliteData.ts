// Satellite data types
export interface SatellitePosition {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  altitude: number;
  velocity: number;
  timestamp: number;
}

export interface SatelliteInfo {
  id: string;
  name: string;
  altitude: string;
  speed: string;
  period: string;
  inclination: string;
  color: string;
}

// Real satellite data (using NORAD IDs for well-known satellites)
export const SATELLITE_DATABASE: Record<string, SatelliteInfo> = {
  "25544": {
    // ISS
    id: "25544",
    name: "International Space Station",
    altitude: "408 km",
    speed: "7.66 km/s",
    period: "92.68 minutes",
    inclination: "51.64°",
    color: "#ff6b6b",
  },
  "20580": {
    // Hubble
    id: "20580",
    name: "Hubble Space Telescope",
    altitude: "547 km",
    speed: "7.5 km/s",
    period: "95.4 minutes",
    inclination: "28.47°",
    color: "#4ecdc4",
  },
  "25933": {
    // GPS IIF-12
    id: "25933",
    name: "GPS IIF-12",
    altitude: "20,200 km",
    speed: "3.87 km/s",
    period: "12 hours",
    inclination: "55°",
    color: "#45b7d1",
  },
  "25544": {
    // Tiangong-1
    id: "37820",
    name: "Tiangong-1",
    altitude: "350 km",
    speed: "7.7 km/s",
    period: "91.5 minutes",
    inclination: "42.8°",
    color: "#f39c12",
  },
  "43013": {
    // Starlink
    id: "43013",
    name: "Starlink-1007",
    altitude: "550 km",
    speed: "7.5 km/s",
    period: "95.6 minutes",
    inclination: "53°",
    color: "#9b59b6",
  },
};

// Convert lat/lng/alt to 3D position
export function latLngAltToPosition(
  lat: number,
  lng: number,
  alt: number
): [number, number, number] {
  const earthRadius = 1; // Normalized Earth radius
  const totalRadius = earthRadius + alt / 6371; // Convert km to normalized units

  // Convert to radians
  const latRad = (lat * Math.PI) / 180;
  const lngRad = (lng * Math.PI) / 180;

  // Convert to 3D coordinates
  const x = totalRadius * Math.cos(latRad) * Math.cos(lngRad);
  const y = totalRadius * Math.sin(latRad);
  const z = totalRadius * Math.cos(latRad) * Math.sin(lngRad);

  return [x, y, z];
}

// Simulate real-time satellite positions (in a real app, you'd fetch from an API)
export function getSatellitePositions(): SatellitePosition[] {
  const now = Date.now();
  const satellites: SatellitePosition[] = [];

  // ISS - Low Earth Orbit
  const issTime = now / 1000 / 92.68; // 92.68 minute period
  const issLng = (issTime * 360) % 360;
  satellites.push({
    id: "25544",
    name: "ISS",
    latitude: 51.6 * Math.sin(issTime * 0.1), // Varies between ±51.6°
    longitude: issLng,
    altitude: 408,
    velocity: 7.66,
    timestamp: now,
  });

  // Hubble - Similar orbit to ISS
  const hubbleTime = now / 1000 / 95.4;
  const hubbleLng = (hubbleTime * 360) % 360;
  satellites.push({
    id: "20580",
    name: "Hubble",
    latitude: 28.5 * Math.sin(hubbleTime * 0.1),
    longitude: hubbleLng,
    altitude: 547,
    velocity: 7.5,
    timestamp: now,
  });

  // GPS - Geostationary-like orbit
  const gpsTime = now / 1000 / (12 * 3600); // 12 hour period
  const gpsLng = (gpsTime * 360) % 360;
  satellites.push({
    id: "25933",
    name: "GPS",
    latitude: 55 * Math.sin(gpsTime * 0.1),
    longitude: gpsLng,
    altitude: 20200,
    velocity: 3.87,
    timestamp: now,
  });

  // Starlink - Low Earth Orbit
  const starlinkTime = now / 1000 / 95.6;
  const starlinkLng = (starlinkTime * 360) % 360;
  satellites.push({
    id: "43013",
    name: "Starlink",
    latitude: 53 * Math.sin(starlinkTime * 0.1),
    longitude: starlinkLng,
    altitude: 550,
    velocity: 7.5,
    timestamp: now,
  });

  return satellites;
}

// Get satellite info by ID
export function getSatelliteInfo(id: string): SatelliteInfo | undefined {
  return SATELLITE_DATABASE[id];
}

// Calculate orbital period from altitude (simplified)
export function calculateOrbitalPeriod(altitudeKm: number): number {
  const earthRadius = 6371; // km
  const totalRadius = earthRadius + altitudeKm;
  const period =
    2 * Math.PI * Math.sqrt(Math.pow(totalRadius, 3) / 3.986004418e14); // seconds
  return period / 60; // minutes
}
