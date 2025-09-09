import TLE_DATA from "./satellites.json";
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
  // TLE orbital data
  tleData?: {
    noradId: string;
    name: string;
    inclination: number;
    raan: number;
    eccentricity: number;
    argPerigee: number;
    meanAnomaly: number;
    meanMotion: number;
    periodMinutes: number;
    altitudeKm: number;
  };
}

// Physical constants
export const EARTH_RADIUS_KM = 6371;
export const EARTH_MU = 3.986004418e14; // Standard gravitational parameter (m³/s²)
export const SCALE_FACTOR = 0.0001; // Scale factor for visualization

// // TLE data for Starlink satellites
// export const TLE_DATA = [
//   {
//     name: "STARLINK-1008",
//     line1:
//       "1 44714U 19074B   25215.35728276  .00000457  00000-0  49580-4 0  9992",
//     line2:
//       "2 44714  53.0536  86.7553 0001304  93.8007 266.3131 15.06393606315845",
//   },
//   {
//     name: "STARLINK-1010",
//     line1:
//       "1 44716U 19074D   25216.58335648  .00148495  00000-0  15037-2 0  9990",
//     line2:
//       "2 44716  53.0539  52.4552 0004252 224.8256 157.8672 15.64298320316583",
//   },
//   {
//     name: "STARLINK-1011",
//     line1:
//       "1 44717U 19074E   25216.58335648  .02357518  00000-0  91146-1 0  9995",
//     line2:
//       "2 44717  53.0531 100.8192 0001138  89.7769 273.5707 15.22264875315925",
//   },
//   {
//     name: "STARLINK-1012",
//     line1:
//       "1 44718U 19074F   25215.93226900  .00001632  00000-0  12841-3 0  9992",
//     line2:
//       "2 44718  53.0533  84.1715 0001484 102.5388 257.5767 15.06415088316091",
//   },
//   {
//     name: "STARLINK-1013",
//     line1:
//       "1 44719U 19074G   25216.58335648  .00313685  48567-4  90085-3 0  9999",
//     line2:
//       "2 44719  53.0450  38.4778 0001457 155.0471  15.2831 15.92667614316783",
//   },
//   {
//     name: "STARLINK-1015",
//     line1:
//       "1 44721U 19074J   25215.91668981  .00238676  00000-0  14808-2 0  9997",
//     line2:
//       "2 44721  53.0518  48.6037 0005464 122.8405 112.6880 15.75786734  6028",
//   },
//   {
//     name: "STARLINK-1017",
//     line1:
//       "1 44723U 19074L   25215.92442180  .00014815  00000-0  95507-3 0  9994",
//     line2:
//       "2 44723  53.0547  83.7780 0003080 101.8030 258.3306 15.08521984315934",
//   },
//   {
//     name: "STARLINK-1019",
//     line1:
//       "1 44724U 19074M   25215.92860040  .00002417  00000-0  18109-3 0  9992",
//     line2:
//       "2 44724  53.0545  84.1865 0001310  87.8384 272.2755 15.06398522316090",
//   },
//   {
//     name: "STARLINK-1020",
//     line1:
//       "1 44725U 19074N   25215.00528277  .00001826  00000-0  14147-3 0  9996",
//     line2:
//       "2 44725  53.0545 108.3332 0001344 100.5642 259.5499 15.06387575315500",
//   },
//   {
//     name: "STARLINK-1021",
//     line1:
//       "1 44726U 19074P   25216.58335648  .00181773  00000-0  13359-2 0  9992",
//     line2:
//       "2 44726  53.0490  49.4545 0007005 134.7418  95.9036 15.72012107316634",
//   },
//   {
//     name: "STARLINK-1029",
//     line1:
//       "1 44734U 19074X   25215.91668981  .00141930  00000-0  11917-2 0  9995",
//     line2:
//       "2 44734  53.0574 334.9663 0008816 292.2476  61.8101 15.68935755317605",
//   },
//   {
//     name: "STARLINK-1030",
//     line1:
//       "1 44735U 19074Y   25216.58335648  .00124237  00000-0  67696-3 0  9998",
//     line2:
//       "2 44735  53.0459  68.9421 0005853 120.7666 295.7508 15.79061578316364",
//   },
//   {
//     name: "STARLINK-1031",
//     line1:
//       "1 44736U 19074Z   25214.01187808  .00033175  00000-0  11059-2 0  9999",
//     line2:
//       "2 44736  53.0577 102.2184 0005148  83.7442 276.4143 15.30807030315684",
//   },
//   {
//     name: "STARLINK-1036",
//     line1:
//       "1 44741U 19074AE  25216.49439747  .00001308  00000-0  10671-3 0  9994",
//     line2:
//       "2 44741  53.0542 101.6498 0001154  82.8004 277.3116 15.06399905315905",
//   },
//   {
//     name: "STARLINK-1039",
//     line1:
//       "1 44744U 19074AH  25215.48894323  .00015083  00000-0  10073-2 0  9990",
//     line2:
//       "2 44744  53.0530 126.1111 0002650 122.4400 237.6846 15.07202976315307",
//   },
//   {
//     name: "STARLINK-1042",
//     line1:
//       "1 44747U 19074AL  25215.54135814  .00012054  00000-0  31371-3 0  9993",
//     line2:
//       "2 44747  53.0493  52.5535 0002683 166.9785 193.1288 15.39336477316367",
//   },
//   {
//     name: "STARLINK-1043",
//     line1:
//       "1 44748U 19074AM  25216.06867321  .00002311  00000-0  17399-3 0  9996",
//     line2:
//       "2 44748  53.0552 123.5613 0001540  92.7385 267.3780 15.06395524315567",
//   },
//   {
//     name: "STARLINK-1046",
//     line1:
//       "1 44751U 19074AQ  25216.14975970  .00006153  00000-0  43151-3 0  9992",
//     line2:
//       "2 44751  53.0555 123.1945 0001406  89.4417 270.6733 15.06410164315572",
//   },
//   {
//     name: "STARLINK-1047",
//     line1:
//       "1 44752U 19074AR  25215.33743460  .00016565  00000-0  64221-3 0  9999",
//     line2:
//       "2 44752  53.0738  81.5233 0001582 228.1767 131.9096 15.26277460315920",
//   },
//   {
//     name: "STARLINK-1048",
//     line1:
//       "1 44753U 19074AS  25215.91017270  .00002251  00000-0  16993-3 0  9997",
//     line2:
//       "2 44753  53.0540  84.2713 0001320  87.3590 272.7550 15.06403874316090",
//   },
//   {
//     name: "STARLINK-1053",
//     line1:
//       "1 44758U 19074AX  25215.86612957  .00025211  00000-0  42269-3 0  9995",
//     line2:
//       "2 44758  53.0443  73.6938 0001058 121.4978 238.6134 15.51696684316087",
//   },
// ];

// Parse TLE data to extract orbital parameters
export function parseTLE(tle: { name: string; line1: string; line2: string }) {
  const line2 = tle.line2;

  // Extract NORAD ID from line 2
  const noradId = line2.substring(2, 7).trim();

  // Parse orbital elements from line 2
  const inclination = parseFloat(line2.substring(8, 16));
  const raan = parseFloat(line2.substring(17, 25));
  const eccentricity = parseFloat("0." + line2.substring(26, 33));
  const argPerigee = parseFloat(line2.substring(34, 42));
  const meanAnomaly = parseFloat(line2.substring(43, 51));
  const meanMotion = parseFloat(line2.substring(52, 63));

  // Calculate period from mean motion (revolutions per day)
  const periodMinutes = (24 * 60) / meanMotion;

  // Calculate altitude from mean motion using Kepler's third law
  const periodSeconds = periodMinutes * 60;
  const semiMajorAxis = Math.pow(
    (EARTH_MU * Math.pow(periodSeconds, 2)) / (4 * Math.pow(Math.PI, 2)),
    1 / 3
  );
  const altitudeKm = semiMajorAxis / 1000 - EARTH_RADIUS_KM;

  return {
    noradId,
    name: tle.name,
    inclination,
    raan,
    eccentricity,
    argPerigee,
    meanAnomaly,
    meanMotion,
    periodMinutes,
    altitudeKm,
  };
}

// Generate satellite database from TLE data
export const SATELLITE_DATABASE: Record<string, SatelliteInfo> = {};

// Populate database with TLE satellites
(TLE_DATA as Array<{ name: string; line1: string; line2: string }>)
  .filter(
    (tle) => Math.random() < 0.00085
    // tle.name.toLowerCase().includes("starlink")
  )
  // .slice(800, 950)
  .forEach((tle) => {
    const orbitalData = parseTLE(tle);
    const colors = [
      "#fff",
      // "#3498db",
      // "#2ecc71",
      // "#f39c12",
      // "#9b59b6",
      // "#1abc9c",
      // "#e67e22",
      // "#34495e",
    ];
    const colorIndex = parseInt(orbitalData.noradId) % colors.length;

    SATELLITE_DATABASE[orbitalData.noradId] = {
      id: orbitalData.noradId,
      name: orbitalData.name,
      altitude: `${Math.round(orbitalData.altitudeKm)} km`,
      altitudeKm: orbitalData.altitudeKm,
      speed: `${Math.round(
        calculateOrbitalVelocity(orbitalData.altitudeKm) * 3.6
      )} km/h`,
      period: `${orbitalData.periodMinutes.toFixed(1)} minutes`,
      periodMinutes: orbitalData.periodMinutes,
      inclination: `${orbitalData.inclination.toFixed(1)}°`,
      inclinationDeg: orbitalData.inclination,
      color: colors[colorIndex],
      beamWidth: 0.78, // Starlink beam width for ~48 km² coverage
      transmitPower: 250,
      // Store TLE data for position calculations
      tleData: orbitalData,
    };
  });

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

// Enhanced orbital position calculation using TLE data
export function calculateOrbitalPosition(
  satelliteId: string,
  timeOffsetMs: number = 0
): SatellitePosition | null {
  const info = SATELLITE_DATABASE[satelliteId];
  if (!info || !info.tleData) return null;

  const tle = info.tleData;
  const currentTime = Date.now() + timeOffsetMs;

  // Calculate orbital period in milliseconds
  const periodMs = tle.periodMinutes * 60 * 1000;

  // Calculate mean motion (radians per millisecond)
  const meanMotionRadPerMs = (2 * Math.PI) / periodMs;

  // Calculate time elapsed since a reference point (use current time for animation)
  // This creates a continuous orbital motion
  const timeElapsed = currentTime % periodMs;

  // Calculate current mean anomaly based on time progression
  const meanAnomalyRad = (meanMotionRadPerMs * timeElapsed) % (2 * Math.PI);

  // For near-circular orbits (e < 0.1), true anomaly ≈ mean anomaly
  const trueAnomalyRad = meanAnomalyRad;

  // Calculate orbital radius
  const orbitalRadius = EARTH_RADIUS_KM + tle.altitudeKm;

  // Calculate position in orbital plane
  const x_orbital = orbitalRadius * Math.cos(trueAnomalyRad);
  const y_orbital = orbitalRadius * Math.sin(trueAnomalyRad);

  // Apply orbital elements
  const inclinationRad = (tle.inclination * Math.PI) / 180;
  const raanRad = (tle.raan * Math.PI) / 180;
  const argPerigeeRad = (tle.argPerigee * Math.PI) / 180;

  // Rotate by argument of perigee
  const cosArgP = Math.cos(argPerigeeRad);
  const sinArgP = Math.sin(argPerigeeRad);
  const x_perigee = x_orbital * cosArgP - y_orbital * sinArgP;
  const y_perigee = x_orbital * sinArgP + y_orbital * cosArgP;

  // Apply inclination
  const cosInc = Math.cos(inclinationRad);
  const sinInc = Math.sin(inclinationRad);
  const x_inclined = x_perigee;
  const y_inclined = y_perigee * cosInc;
  const z_inclined = y_perigee * sinInc;

  // Apply RAAN
  const cosRAAN = Math.cos(raanRad);
  const sinRAAN = Math.sin(raanRad);
  const x_earth = x_inclined * cosRAAN - y_inclined * sinRAAN;
  const y_earth = x_inclined * sinRAAN + y_inclined * cosRAAN;
  const z_earth = z_inclined;

  // Convert to lat/lng
  const latitude = (Math.asin(y_earth / orbitalRadius) * 180) / Math.PI;
  const longitude = (Math.atan2(z_earth, x_earth) * 180) / Math.PI;

  return {
    id: satelliteId,
    name: info.name,
    latitude,
    longitude,
    altitude: tle.altitudeKm,
    velocity: calculateOrbitalVelocity(tle.altitudeKm),
    timestamp: currentTime,
    inclination: tle.inclination,
    eccentricity: tle.eccentricity,
    meanAnomaly: (meanAnomalyRad * 180) / Math.PI,
    argumentOfPerigee: tle.argPerigee,
    rightAscensionOfAscendingNode: tle.raan,
  };
}

// Calculate orbital velocity from altitude
export function calculateOrbitalVelocity(altitudeKm: number): number {
  const r = (EARTH_RADIUS_KM + altitudeKm) * 1000; // Convert to meters
  return Math.sqrt(EARTH_MU / r) / 1000; // Convert back to km/s
}

// Enhanced satellite positions with proper orbital mechanics
export function getSatellitePositions(
  timeMultiplier: number = 1,
  simulatedTime?: number
): SatellitePosition[] {
  const satellites: SatellitePosition[] = [];
  const baseTime = simulatedTime || Date.now();
  const timeOffset = baseTime - Date.now(); // Time difference from real time

  // Calculate positions for all satellites in database
  Object.keys(SATELLITE_DATABASE).forEach((id) => {
    const position = calculateOrbitalPosition(id, timeOffset);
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
