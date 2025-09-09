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
import ViewControls from '../components/ViewControls';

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
  isSelected = false 
}: { 
  position: [number, number, number], 
  color?: string,
  name?: string,
  onClick?: () => void,
  isSelected?: boolean
}) {
  const satelliteRef = useRef<THREE.Group>(null);
  
  return (
    <group ref={satelliteRef} position={position} onClick={onClick}>
      <mesh>
        <sphereGeometry args={[0.02, 16, 16]} />
        <meshBasicMaterial color={isSelected ? "#ffff00" : color} />
      </mesh>
      {/* Glow effect for selected satellite */}
      {isSelected && (
        <mesh>
          <sphereGeometry args={[0.05, 16, 16]} />
          <meshBasicMaterial color={color} transparent opacity={0.3} />
        </mesh>
      )}
      {name && (
        <Text
          position={[0, 0.05, 0]}
          fontSize={0.03}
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
  if (!info) return null;
  
  // Calculate proper orbital radius with scaling
  const earthRadius = 1;
  const scaledAltitude = altitude > 2000 ? 
    Math.log(altitude / 2000) * 0.5 + (2000 / 6371) : 
    altitude / 6371;
  const orbitalRadius = earthRadius + scaledAltitude;
  
  // Create orbit path with inclination
  const inclinationRad = (info.inclinationDeg * Math.PI) / 180;
  
  for (let i = 0; i <= 128; i++) {
    const angle = (i / 128) * Math.PI * 2;
    const x = Math.cos(angle) * orbitalRadius;
    const y = Math.sin(angle) * orbitalRadius * Math.sin(inclinationRad);
    const z = Math.sin(angle) * orbitalRadius * Math.cos(inclinationRad);
    
    points.push(new THREE.Vector3(x, y, z));
  }
  
  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  
  return (
    <lineSegments geometry={geometry}>
      <lineBasicMaterial color={color} transparent opacity={0.4} />
    </lineSegments>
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
    </group>
  );
}

// Main scene component
function Scene({ 
  selectedSatellite, 
  onSatelliteSelect,
  timeMultiplier,
  isPlaying,
  currentView,
  showOrbits,
  showLabels,
  showBeams
}: { 
  selectedSatellite: string | null,
  onSatelliteSelect: (id: string) => void,
  timeMultiplier: number,
  isPlaying: boolean,
  currentView: string,
  showOrbits: boolean,
  showLabels: boolean,
  showBeams: boolean
}) {
  const [satellitePositions, setSatellitePositions] = useState<SatellitePosition[]>([]);
  const [simulatedTime, setSimulatedTime] = useState(Date.now());

  useEffect(() => {
    // Update satellite positions with proper time scaling
    const updatePositions = () => {
      if (isPlaying) {
        setSimulatedTime(prev => prev + (1000 * timeMultiplier));
      }
      // Use enhanced position calculation with time multiplier
      const positions = getSatellitePositions(timeMultiplier);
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
              name={showLabels && selectedSatellite === sat.id ? sat.name : undefined}
              onClick={() => onSatelliteSelect(sat.id)}
              isSelected={selectedSatellite === sat.id}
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

// Information panel component
function InfoPanel({ selectedSatellite }: { selectedSatellite: string | null }) {
  if (!selectedSatellite) {
    return (
      <div className="absolute top-4 left-4 glass-panel rounded-lg p-4 text-white max-w-sm">
        <h3 className="text-lg font-bold mb-2 flex items-center gap-2">
          <span className="text-blue-400">🛰️</span>
          Satellite Tracker
        </h3>
        <p className="text-sm text-gray-300 mb-3">
          Click on a satellite to view its details. Use mouse to rotate, zoom, and pan the view.
        </p>
        <div className="text-xs text-gray-400 space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-green-400">•</span>
            Real-time satellite positions
          </div>
          <div className="flex items-center gap-2">
            <span className="text-blue-400">•</span>
            Interactive 3D visualization
          </div>
          <div className="flex items-center gap-2">
            <span className="text-purple-400">•</span>
            Orbital mechanics simulation
          </div>
        </div>
      </div>
    );
  }

  const data = getSatelliteInfo(selectedSatellite);
  
  if (!data) {
    return (
      <div className="absolute top-4 left-4 glass-panel rounded-lg p-4 text-white max-w-sm">
        <h3 className="text-lg font-bold mb-2 text-red-400">Satellite Not Found</h3>
        <p className="text-sm text-gray-300">No data available for this satellite.</p>
      </div>
    );
  }
  
  return (
    <div className="absolute top-4 left-4 glass-panel rounded-lg p-4 text-white max-w-sm">
      <div className="flex items-center gap-2 mb-3">
        <div 
          className="w-3 h-3 rounded-full satellite-glow" 
          style={{ backgroundColor: data.color }}
        ></div>
        <h3 className="text-lg font-bold">{data.name}</h3>
      </div>
      <div className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-gray-400">Altitude:</span>
          <span className="text-white font-mono">{data.altitude}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-400">Speed:</span>
          <span className="text-white font-mono">{data.speed}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-400">Orbital Period:</span>
          <span className="text-white font-mono">{data.period}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-400">Inclination:</span>
          <span className="text-white font-mono">{data.inclination}</span>
        </div>
      </div>
      <button 
        onClick={() => window.location.reload()}
        className="mt-3 text-xs text-blue-400 hover:text-blue-300 underline transition-colors"
      >
        Deselect
      </button>
    </div>
  );
}

// Controls panel
function ControlsPanel() {
  return (
    <div className="absolute bottom-4 left-4 glass-panel rounded-lg p-4 text-white">
      <h4 className="text-sm font-bold mb-2 flex items-center gap-2">
        <span className="text-yellow-400">🎮</span>
        Controls
      </h4>
      <div className="text-xs space-y-1">
        <div className="flex items-center gap-2">
          <span className="text-blue-400">🖱️</span>
          <span>Left click + drag: Rotate</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-green-400">🖱️</span>
          <span>Right click + drag: Pan</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-purple-400">🖱️</span>
          <span>Scroll: Zoom</span>
        </div>
      </div>
    </div>
  );
}

export default function SatelliteTracker() {
  const [selectedSatellite, setSelectedSatellite] = useState<string | null>(null);
  const [timeMultiplier, setTimeMultiplier] = useState(1);
  const [isPlaying, setIsPlaying] = useState(true);
  const [currentView, setCurrentView] = useState('earth');
  const [showOrbits, setShowOrbits] = useState(true);
  const [showLabels, setShowLabels] = useState(false);
  const [showBeams, setShowBeams] = useState(true);

  const handleSatelliteSelect = (id: string) => {
    setSelectedSatellite(selectedSatellite === id ? null : id);
  };

  const handleTimeChange = (multiplier: number) => {
    setTimeMultiplier(multiplier);
  };

  const handlePause = () => {
    setIsPlaying(false);
  };

  const handlePlay = () => {
    setIsPlaying(true);
  };

  const handleViewChange = (view: string) => {
    setCurrentView(view);
  };

  const handleToggleOrbits = () => {
    setShowOrbits(!showOrbits);
  };

  const handleToggleLabels = () => {
    setShowLabels(!showLabels);
  };

  const handleToggleBeams = () => {
    setShowBeams(!showBeams);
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
            currentView={currentView}
            showOrbits={showOrbits}
            showLabels={showLabels}
            showBeams={showBeams}
          />
          <OrbitControls 
            enablePan={true}
            enableZoom={true}
            enableRotate={true}
            minDistance={2}
            maxDistance={10}
            target={[0, 0, 0]}
          />
        </Suspense>
      </Canvas>
      
      <InfoPanel selectedSatellite={selectedSatellite} />
      <ControlsPanel />
      <TimeControls 
        onTimeChange={handleTimeChange}
        onPause={handlePause}
        onPlay={handlePlay}
        isPlaying={isPlaying}
      />
      <ViewControls 
        onViewChange={handleViewChange}
        currentView={currentView}
        onToggleOrbits={handleToggleOrbits}
        showOrbits={showOrbits}
        onToggleLabels={handleToggleLabels}
        showLabels={showLabels}
        onToggleBeams={handleToggleBeams}
        showBeams={showBeams}
      />
      
      {/* Header */}
      <div className="absolute top-4 right-4 glass-panel rounded-lg p-4 text-white">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <span className="text-blue-400">🛰️</span>
          Satellite Tracker
        </h1>
        <p className="text-sm text-gray-300">Real-time 3D visualization</p>
        <div className="mt-2 text-xs text-gray-400 space-y-1">
          <div className="flex justify-between">
            <span>Tracking:</span>
            <span className={selectedSatellite ? 'text-green-400' : 'text-gray-500'}>
              {selectedSatellite ? getSatelliteInfo(selectedSatellite)?.name : 'None'}
            </span>
          </div>
          <div className="flex justify-between">
            <span>Time:</span>
            <span className={isPlaying ? 'text-blue-400' : 'text-red-400'}>
              {isPlaying ? `${timeMultiplier}x` : 'Paused'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}