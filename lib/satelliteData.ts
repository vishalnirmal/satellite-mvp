// Satellite data types
export interface SatellitePosition {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  altitude: number;
  velocity: number;
  timestamp: number;
  // Add orbital elements for proper scaling
  inclination: number; // degrees
  eccentricity: number;
  meanAnomaly: number; // degrees
  argumentOfPerigee: number; // degrees
  rightAscensionOfAscendingNode: number; // degrees
}

export interface SatelliteInfo {
  id: string;
  name: string;
  altitude: string;
  speed: string;
  period: string;
  inclination: string;
  color: string;
  // Add numerical values for calculations
  altitudeKm: number;
  inclinationDeg: number;
  periodMinutes: number;
  beamWidth: number; // degrees - antenna beam width
  transmitPower: number; // watts
}

// Physical constants
export const EARTH_RADIUS_KM = 6371;
export const EARTH_MU = 3.986004418e14; // Standard gravitational parameter (m³/s²)
export const SCALE_FACTOR = 0.0001; // Scale factor for visualization

// Enhanced satellite database with proper orbital parameters - Starlink only
export const SATELLITE_DATABASE: Record<string, SatelliteInfo> = {
  "56413": {
    id: "56413",
    name: "STARLINK-6258",
    altitude: "575 km",
    altitudeKm: 575,
    speed: "27,263 km/h",
    period: "96.2 minutes",
    periodMinutes: 96.2,
    inclination: "53°",
    inclinationDeg: 53,
    color: "#e74c3c",
    beamWidth: 45, // Starlink typical beam width
    transmitPower: 250,
  },
};

// Enhanced position calculation with proper orbital mechanics
export function latLngAltToPosition(
  lat: number,
  lng: number,
  alt: number
): [number, number, number] {
  const earthRadius = 1; // Normalized Earth radius for visualization
  // Use logarithmic scaling for very high altitudes to keep them visible
  const scaledAltitude =
    alt > 2000
      ? Math.log(alt / 2000) * 0.5 + 2000 / EARTH_RADIUS_KM
      : alt / EARTH_RADIUS_KM;

  const totalRadius = earthRadius + scaledAltitude;

  // Convert to radians
  const latRad = (lat * Math.PI) / 180;
  const lngRad = (lng * Math.PI) / 180;

  // Convert to 3D coordinates
  const x = totalRadius * Math.cos(latRad) * Math.cos(lngRad);
  const y = totalRadius * Math.sin(latRad);
  const z = totalRadius * Math.cos(latRad) * Math.sin(lngRad);

  return [x, y, z];
}

// Calculate realistic coverage radius based on satellite altitude and beam width
export function calculateCoverageRadius(
  altitudeKm: number,
  beamWidthDegrees: number
): number {
  // Calculate the radius of coverage on Earth's surface
  const beamWidthRad = (beamWidthDegrees * Math.PI) / 180;
  const elevationAngle = Math.PI / 6; // 30 degrees minimum elevation for good signal

  // Calculate the ground range using spherical trigonometry
  const earthRadius = EARTH_RADIUS_KM;
  const satelliteHeight = altitudeKm;

  // Calculate maximum ground range
  const gamma = Math.acos(
    (earthRadius * Math.cos(elevationAngle)) / (earthRadius + satelliteHeight)
  );
  const groundRange = earthRadius * gamma;

  // Apply beam width constraint
  const beamConstrainedRange = Math.min(
    groundRange,
    satelliteHeight * Math.tan(beamWidthRad / 2)
  );

  // Convert to normalized units for visualization
  return beamConstrainedRange / EARTH_RADIUS_KM;
}

// Enhanced orbital position calculation with proper Kepler elements
export function calculateOrbitalPosition(
  satelliteId: string,
  timeOffsetMs: number = 0
): SatellitePosition | null {
  const info = SATELLITE_DATABASE[satelliteId];
  if (!info) return null;

  const currentTime = Date.now() + timeOffsetMs;
  const periodMs = info.periodMinutes * 60 * 1000;

  // Calculate mean motion (radians per millisecond)
  const meanMotion = (2 * Math.PI) / periodMs;

  // Calculate current mean anomaly
  const meanAnomaly = (meanMotion * currentTime) % (2 * Math.PI);

  // For circular orbits, true anomaly ≈ mean anomaly
  const trueAnomaly = meanAnomaly;

  // Calculate orbital radius (assuming circular orbit)
  const orbitalRadius = EARTH_RADIUS_KM + info.altitudeKm;

  // Calculate position in orbital plane
  const x_orbital = orbitalRadius * Math.cos(trueAnomaly);
  const y_orbital = orbitalRadius * Math.sin(trueAnomaly);

  // Apply inclination and rotation to get Earth-fixed coordinates
  const inclinationRad = (info.inclinationDeg * Math.PI) / 180;
  const raan = (currentTime / periodMs) * 2 * Math.PI; // Simplified RAAN progression

  // Transform to Earth-fixed coordinates
  const x_earth =
    x_orbital * Math.cos(raan) -
    y_orbital * Math.sin(raan) * Math.cos(inclinationRad);
  const y_earth = y_orbital * Math.sin(inclinationRad);
  const z_earth =
    x_orbital * Math.sin(raan) +
    y_orbital * Math.cos(raan) * Math.cos(inclinationRad);

  // Convert to lat/lng
  const latitude = (Math.asin(y_earth / orbitalRadius) * 180) / Math.PI;
  const longitude = (Math.atan2(z_earth, x_earth) * 180) / Math.PI;

  return {
    id: satelliteId,
    name: info.name,
    latitude,
    longitude,
    altitude: info.altitudeKm,
    velocity: calculateOrbitalVelocity(info.altitudeKm),
    timestamp: currentTime,
    inclination: info.inclinationDeg,
    eccentricity: 0, // Assuming circular orbits
    meanAnomaly: (meanAnomaly * 180) / Math.PI,
    argumentOfPerigee: 0,
    rightAscensionOfAscendingNode: (raan * 180) / Math.PI,
  };
}

// Calculate orbital velocity from altitude
export function calculateOrbitalVelocity(altitudeKm: number): number {
  const r = (EARTH_RADIUS_KM + altitudeKm) * 1000; // Convert to meters
  return Math.sqrt(EARTH_MU / r) / 1000; // Convert back to km/s
}

// Enhanced satellite positions with proper orbital mechanics
export function getSatellitePositions(
  timeMultiplier: number = 1
): SatellitePosition[] {
  const satellites: SatellitePosition[] = [];
  const timeOffset = 0; // Could be used for time travel simulation

  // Calculate positions for all satellites in database
  Object.keys(SATELLITE_DATABASE).forEach((id) => {
    const position = calculateOrbitalPosition(id, timeOffset * timeMultiplier);
    if (position) {
      satellites.push(position);
    }
  });

  return satellites;
}

// Get satellite info by ID
export function getSatelliteInfo(id: string): SatelliteInfo | undefined {
  return SATELLITE_DATABASE[id];
}

// Calculate orbital period from altitude using Kepler's third law
export function calculateOrbitalPeriod(altitudeKm: number): number {
  const totalRadius = (EARTH_RADIUS_KM + altitudeKm) * 1000; // Convert to meters
  const period = 2 * Math.PI * Math.sqrt(Math.pow(totalRadius, 3) / EARTH_MU); // seconds
  return period / 60; // minutes
}

// Calculate satellite footprint (coverage area) parameters
export function calculateSatelliteFootprint(
  altitudeKm: number,
  beamWidthDegrees: number
) {
  const coverageRadius = calculateCoverageRadius(altitudeKm, beamWidthDegrees);
  const coverageAreaKm2 =
    Math.PI * Math.pow(coverageRadius * EARTH_RADIUS_KM, 2);

  return {
    radiusKm: coverageRadius * EARTH_RADIUS_KM,
    radiusNormalized: coverageRadius,
    areaKm2: coverageAreaKm2,
    hexagonSideLength: coverageRadius * 0.8, // Approximate hexagon inscribed in circle
  };
}

// Calculate line-of-sight distance between satellite and ground point
export function calculateLineOfSight(
  satLat: number,
  satLng: number,
  satAlt: number,
  groundLat: number,
  groundLng: number
): number {
  const satPos = latLngAltToPosition(satLat, satLng, satAlt);
  const groundPos = latLngAltToPosition(groundLat, groundLng, 0);

  const dx = satPos[0] - groundPos[0];
  const dy = satPos[1] - groundPos[1];
  const dz = satPos[2] - groundPos[2];

  return Math.sqrt(dx * dx + dy * dy + dz * dz) * EARTH_RADIUS_KM;
}
