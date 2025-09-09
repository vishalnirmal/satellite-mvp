'use client';

import { Canvas, useLoader } from '@react-three/fiber';
import { Suspense, useState, useEffect, useRef } from 'react';
import { OrbitControls, Stars, Text } from '@react-three/drei';
import * as THREE from 'three';
import { 
  getSatellitePositions, 
  getSatelliteInfo, 
  latLngAltToPosition,
  calculateSatelliteFootprint,
  calculateCoverageRadius,
  type SatellitePosition,
  type SatelliteInfo 
} from '../lib/satelliteData';
import TimeControls from '../components/TimeControls';

// Earth component with realistic texture
function Earth() {
  const earthRef = useRef<THREE.Mesh>(null);
  
  // Load the Earth texture with error handling
  const earthTexture = useLoader(
    THREE.TextureLoader,
    '/earth.webp'
  );
  
  // Configure texture settings for better quality
  useEffect(() => {
    if (earthTexture) {
      earthTexture.wrapS = THREE.RepeatWrapping;
      earthTexture.wrapT = THREE.RepeatWrapping;
      earthTexture.anisotropy = 16; // High quality filtering
    }
  }, [earthTexture]);

  return (
    <mesh ref={earthRef}>
      <sphereGeometry args={[1, 128, 128]} />
      <meshPhongMaterial 
        map={earthTexture}
        shininess={100}
        transparent
        opacity={0.95}
        // Add some surface variation
        bumpScale={0.02}
        // Add specular highlights for water
        specular={new THREE.Color(0x111111)}
        specularMap={earthTexture}
        // Fallback color if texture fails to load
        color={earthTexture ? undefined : "#4A90E2"}
      />
    </mesh>
  );
}

// Satellite component
function Satellite({ 
  position, 
  color = "#ff6b6b", 
  name, 
  onClick,
  isSelected = false,
  isHighlighted = false
}: { 
  position: [number, number, number], 
  color?: string,
  name?: string,
  onClick?: () => void,
  isSelected?: boolean,
  isHighlighted?: boolean
}) {
  const satelliteRef = useRef<THREE.Group>(null);
  
  // Determine satellite appearance based on selection state
  const satelliteColor = isSelected ? "#ffff00" : (isHighlighted ? color : "#666666");
  const satelliteSize = isSelected ? 0.008 : (isHighlighted ? 0.006 : 0.004);
  const glowSize = isSelected ? 0.012 : (isHighlighted ? 0.008 : 0.005);
  const glowOpacity = isSelected ? 0.4 : (isHighlighted ? 0.2 : 0.1);
  
  return (
    <group ref={satelliteRef} position={position} onClick={onClick}>
      <mesh>
        <sphereGeometry args={[satelliteSize, 16, 16]} />
        <meshBasicMaterial color={satelliteColor} />
      </mesh>
      {/* Glow effect */}
      <mesh>
        <sphereGeometry args={[glowSize, 16, 16]} />
        <meshBasicMaterial color={satelliteColor} transparent opacity={glowOpacity} />
      </mesh>
      {/* Invisible clickable area for better interaction */}
      <mesh>
        <sphereGeometry args={[0.02, 16, 16]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>
      {name && isSelected && (
        <Text
          position={[0, 0.02, 0]}
          fontSize={0.012}
          color="white"
          anchorX="center"
          anchorY="middle"
        >
          {name}
        </Text>
      )}
    </group>
  );
}

// Enhanced orbit path component with proper scaling
function OrbitPath({ 
  satelliteId, 
  color = "#ffffff",
  altitude 
}: { 
  satelliteId: string;
  color?: string;
  altitude: number;
}) {
  const points = [];
  const info = getSatelliteInfo(satelliteId);
  if (!info || !info.tleData) return null;
  
  const tle = info.tleData;
  
  // Calculate proper orbital radius with scaling
  const earthRadius = 1;
  const scaledAltitude = altitude > 2000 ? 
    Math.log(altitude / 2000) * 0.5 + (2000 / 6371) : 
    altitude / 6371;
  const orbitalRadius = earthRadius + scaledAltitude;
  
  // Apply orbital elements from TLE data
  const inclinationRad = (tle.inclination * Math.PI) / 180;
  const raanRad = (tle.raan * Math.PI) / 180;
  const argPerigeeRad = (tle.argPerigee * Math.PI) / 180;
  
  // Generate orbit path points
  for (let i = 0; i <= 128; i++) {
    const angle = (i / 128) * Math.PI * 2;
    
    // Calculate position in orbital plane
    const x_orbital = Math.cos(angle);
    const y_orbital = Math.sin(angle);
    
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
    
    // Scale to orbital radius
    points.push(new THREE.Vector3(
      x_earth * orbitalRadius,
      y_earth * orbitalRadius,
      z_earth * orbitalRadius
    ));
  }
  
  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  
  return (
    <lineLoop geometry={geometry}>
      <lineBasicMaterial color={color} transparent opacity={0.1} />
    </lineLoop>
  );
}

// Enhanced beam projection with realistic hexagonal coverage scaling
function BeamProjection({ 
  satellitePosition, 
  satelliteId,
  color = "#ff6b6b"
}: { 
  satellitePosition: [number, number, number], 
  satelliteId: string;
  color?: string;
}) {
  const info = getSatelliteInfo(satelliteId);
  if (!info) return null;
  
  // Calculate realistic coverage parameters
  const footprint = calculateSatelliteFootprint(info.altitudeKm, info.beamWidth);
  const coverageRadius = footprint.radiusNormalized;
  
  // Calculate the center point of the beam projection on Earth surface
  const [satX, satY, satZ] = satellitePosition;
  const satVector = new THREE.Vector3(satX, satY, satZ);
  
  // Project satellite position to Earth surface (radius = 1)
  const direction = satVector.clone().normalize();
  const earthSurfacePoint = direction.clone().multiplyScalar(1);
  
  // Create properly scaled hexagon on the Earth surface
  const hexagonPoints: THREE.Vector3[] = [];
  const hexVertices = 6;
  
  // Create a local coordinate system at the beam center
  const up = earthSurfacePoint.clone().normalize();
  let right = new THREE.Vector3(1, 0, 0);
  if (Math.abs(up.dot(right)) > 0.9) {
    right = new THREE.Vector3(0, 1, 0);
  }
  const forward = right.clone().cross(up).normalize();
  right.copy(up.clone().cross(forward).normalize());
  
  // Generate hexagon vertices with proper scaling
  for (let i = 0; i < hexVertices; i++) {
    const angle = (i / hexVertices) * Math.PI * 2;
    const localPoint = new THREE.Vector3(
      Math.cos(angle) * coverageRadius,
      0,
      Math.sin(angle) * coverageRadius
    );
    
    // Transform to world coordinates
    const worldPoint = earthSurfacePoint.clone()
      .add(right.clone().multiplyScalar(localPoint.x))
      .add(forward.clone().multiplyScalar(localPoint.z));
    
    // Project back to Earth surface to maintain spherical geometry
    const normalizedPoint = worldPoint.normalize();
    hexagonPoints.push(normalizedPoint);
  }
  
  // Create geometry for the hexagon
  const geometry = new THREE.BufferGeometry();
  const vertices = [];
  
  // Add center point
  vertices.push(earthSurfacePoint.x, earthSurfacePoint.y, earthSurfacePoint.z);
  
  // Add hexagon vertices
  hexagonPoints.forEach(point => {
    vertices.push(point.x, point.y, point.z);
  });
  
  // Create faces (triangles from center to each edge)
  const indices = [];
  for (let i = 0; i < hexVertices; i++) {
    const next = (i + 1) % hexVertices;
    indices.push(0, i + 1, next + 1);
  }
  
  geometry.setIndex(indices);
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.computeVertexNormals();
  
  return (
    <group>
      {/* Main hexagon coverage area */}
      <mesh geometry={geometry}>
        <meshBasicMaterial 
          color={color} 
          transparent 
          opacity={0.4}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Hexagon outline for better visibility */}
      <lineSegments>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[
              new Float32Array(
                hexagonPoints.flatMap((point: THREE.Vector3, i: number) => {
                  const nextPoint = hexagonPoints[(i + 1) % hexVertices];
                  return [
                    point.x, point.y, point.z,
                    nextPoint.x, nextPoint.y, nextPoint.z
                  ];
                })
              ),
              3
            ]}
          />
        </bufferGeometry>
        <lineBasicMaterial color={color} transparent opacity={0.8} />
      </lineSegments>
      
      {/* Lines from satellite to hexagon corners and center */}
      <lineSegments>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[
              new Float32Array([
                // Line from satellite to center of coverage area
                satX, satY, satZ,
                earthSurfacePoint.x, earthSurfacePoint.y, earthSurfacePoint.z,
                // Lines from satellite to each hexagon corner
                ...hexagonPoints.flatMap((point: THREE.Vector3) => [
                  satX, satY, satZ,
                  point.x, point.y, point.z
                ])
              ]),
              3
            ]}
          />
        </bufferGeometry>
        <lineBasicMaterial color={color} transparent opacity={0.6} />
      </lineSegments>
    </group>
  );
}

// Main scene component
function Scene({ 
  selectedSatellite, 
  onSatelliteSelect,
  timeMultiplier,
  isPlaying,
  showOrbits,
  showLabels,
  showBeams,
  simulatedTime,
  setSimulatedTime
}: { 
  selectedSatellite: string | null,
  onSatelliteSelect: (id: string) => void,
  timeMultiplier: number,
  isPlaying: boolean,
  showOrbits: boolean,
  showLabels: boolean,
  showBeams: boolean,
  simulatedTime: number,
  setSimulatedTime: (time: number) => void
}) {
  const [satellitePositions, setSatellitePositions] = useState<SatellitePosition[]>([]);
  const simulatedTimeRef = useRef(simulatedTime);

  // Update ref when simulatedTime changes
  useEffect(() => {
    simulatedTimeRef.current = simulatedTime;
  }, [simulatedTime]);

  useEffect(() => {
    let lastUpdateTime = Date.now();
    
    // Update satellite positions with proper time scaling
    const updatePositions = () => {
      const now = Date.now();
      const deltaTime = now - lastUpdateTime;
      
      if (isPlaying) {
        // Advance simulated time by the actual elapsed time multiplied by the time multiplier
        setSimulatedTime(simulatedTimeRef.current + (deltaTime * timeMultiplier));
      }
      
      lastUpdateTime = now;
      
      // Use enhanced position calculation with current simulated time
      const positions = getSatellitePositions(timeMultiplier, simulatedTimeRef.current);
      setSatellitePositions(positions);
    };

    updatePositions(); // Initial load
    const interval = setInterval(updatePositions, 100);

    return () => clearInterval(interval);
  }, [timeMultiplier, isPlaying]);

  return (
    <>
      {/* Enhanced Lighting for realistic Earth */}
      <ambientLight intensity={0.4} />
      <directionalLight 
        position={[5, 5, 5]} 
        intensity={1.2}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
      />
      <pointLight position={[-5, -5, -5]} intensity={0.3} color="#4A90E2" />
      
      {/* Earth */}
      <Earth />
      
      {/* Atmospheric glow effect */}
      <mesh>
        <sphereGeometry args={[1.02, 32, 32]} />
        <meshBasicMaterial 
          color="#4A90E2" 
          transparent 
          opacity={0.1}
          side={THREE.BackSide}
        />
      </mesh>
      
      {/* Satellites with enhanced orbits and coverage */}
      {satellitePositions.map((sat) => {
        const position = latLngAltToPosition(sat.latitude, sat.longitude, sat.altitude);
        const info = getSatelliteInfo(sat.id);
        
        return (
          <group key={sat.id}>
            {showOrbits && (
              <OrbitPath 
                satelliteId={sat.id}
                altitude={sat.altitude}
                color={info?.color || '#ffffff'} 
              />
            )}
            {showBeams && (
              <BeamProjection 
                satellitePosition={position}
                satelliteId={sat.id}
                color={info?.color || '#ff6b6b'}
              />
            )}
            <Satellite 
              position={position}
              color={info?.color || '#ff6b6b'}
              name={sat.name}
              onClick={() => onSatelliteSelect(sat.id)}
              isSelected={selectedSatellite === sat.id}
              isHighlighted={selectedSatellite !== null && selectedSatellite !== sat.id}
            />
          </group>
        );
      })}
      
      {/* Stars background */}
      <Stars radius={300} depth={60} count={20000} factor={7} saturation={0} fade />
    </>
  );
}

// Loading component for Three.js scene
function Loading() {
  return (
    <mesh>
      <sphereGeometry args={[0.1, 16, 16]} />
      <meshBasicMaterial color="#4A90E2" />
    </mesh>
  );
}




export default function SatelliteTracker() {
  const [timeMultiplier, setTimeMultiplier] = useState(1);
  const [isPlaying, setIsPlaying] = useState(true);
  const [showOrbits] = useState(true);
  const [showLabels] = useState(true);
  const [showBeams] = useState(true);
  const [selectedSatellite, setSelectedSatellite] = useState<string | null>(null);
  const [simulatedTime, setSimulatedTime] = useState(Date.now());
  const controlsRef = useRef<any>(null);

  const handleTimeChange = (multiplier: number) => {
    setTimeMultiplier(multiplier);
  };

  const handlePause = () => {
    setIsPlaying(false);
  };

  const handlePlay = () => {
    setIsPlaying(true);
  };

  const handleSatelliteSelect = (satelliteId: string) => {
    setSelectedSatellite(satelliteId);
  };



  return (
    <div className="w-full h-screen bg-black relative">
      <Canvas camera={{ position: [0, 0, 5], fov: 60 }}>
        <Suspense fallback={<Loading />}>
          <Scene 
            selectedSatellite={selectedSatellite}
            onSatelliteSelect={handleSatelliteSelect}
            timeMultiplier={timeMultiplier}
            isPlaying={isPlaying}
            showOrbits={showOrbits}
            showLabels={showLabels}
            showBeams={showBeams}
            simulatedTime={simulatedTime}
            setSimulatedTime={setSimulatedTime}
          />
          <OrbitControls 
            ref={controlsRef}
            enablePan={true}
            enableZoom={true}
            enableRotate={true}
            minDistance={1.5}
            maxDistance={50}
            target={[0, 0, 0]}
            zoomSpeed={1.2}
            panSpeed={1.0}
            rotateSpeed={1.0}
          />
        </Suspense>
      </Canvas>
      
      <TimeControls 
        onTimeChange={handleTimeChange}
        onPause={handlePause}
        onPlay={handlePlay}
        isPlaying={isPlaying}
        simulatedTime={simulatedTime}
      />
      
      {/* Satellite Information Panel */}
      {selectedSatellite && (
        <div className="absolute top-4 right-4 bg-black/80 backdrop-blur-sm border border-white/20 rounded-lg p-4 text-white max-w-sm">
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-lg font-semibold">Satellite Info</h3>
            <button 
              onClick={() => setSelectedSatellite(null)}
              className="text-white/60 hover:text-white text-xl"
            >
              ×
            </button>
          </div>
          {(() => {
            const info = getSatelliteInfo(selectedSatellite);
            if (!info) return null;
            
            return (
              <div className="space-y-2 text-sm">
                <div><span className="text-white/60">Name:</span> {info.name}</div>
                <div><span className="text-white/60">NORAD ID:</span> {info.id}</div>
                <div><span className="text-white/60">Altitude:</span> {info.altitude}</div>
                <div><span className="text-white/60">Speed:</span> {info.speed}</div>
                <div><span className="text-white/60">Period:</span> {info.period}</div>
                <div><span className="text-white/60">Inclination:</span> {info.inclination}</div>
                <div className="flex items-center gap-2 mt-3">
                  <span className="text-white/60">Color:</span>
                  <div 
                    className="w-4 h-4 rounded-full border border-white/20"
                    style={{ backgroundColor: info.color }}
                  />
                </div>
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
}