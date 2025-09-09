'use client';

import { Canvas, useLoader } from '@react-three/fiber';
import { Suspense, useState, useEffect, useRef } from 'react';
import { OrbitControls, Stars, Text } from '@react-three/drei';
import * as THREE from 'three';
import { 
  getSatellitePositions, 
  getSatelliteInfo, 
  latLngAltToPosition,
  type SatellitePosition,
  type SatelliteInfo 
} from '../lib/satelliteData';
import TimeControls from '../components/TimeControls';
import ViewControls from '../components/ViewControls';

// Earth component with realistic texture and rotation
function Earth({ rotationSpeed = 0.005 }: { rotationSpeed?: number }) {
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
  
  useEffect(() => {
    if (earthRef.current) {
      // Rotate Earth continuously
      const interval = setInterval(() => {
        if (earthRef.current) {
          earthRef.current.rotation.y += rotationSpeed;
        }
      }, 16);
      return () => clearInterval(interval);
    }
  }, [rotationSpeed]);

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
        <boxGeometry args={[0.02, 0.02, 0.02]} />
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

// Orbit path component
function OrbitPath({ radius, color = "#ffffff" }: { radius: number, color?: string }) {
  const points = [];
  for (let i = 0; i <= 64; i++) {
    const angle = (i / 64) * Math.PI * 2;
    points.push(new THREE.Vector3(
      Math.cos(angle) * radius,
      0,
      Math.sin(angle) * radius
    ));
  }
  
  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  
  return (
    <lineSegments geometry={geometry}>
      <lineBasicMaterial color={color} transparent opacity={0.3} />
    </lineSegments>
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
  earthRotationSpeed
}: { 
  selectedSatellite: string | null,
  onSatelliteSelect: (id: string) => void,
  timeMultiplier: number,
  isPlaying: boolean,
  currentView: string,
  showOrbits: boolean,
  showLabels: boolean,
  earthRotationSpeed: number
}) {
  const [satellitePositions, setSatellitePositions] = useState<SatellitePosition[]>([]);
  const [simulatedTime, setSimulatedTime] = useState(Date.now());

  useEffect(() => {
    // Update satellite positions based on time multiplier
    const updatePositions = () => {
      if (isPlaying) {
        setSimulatedTime(prev => prev + (1000 * timeMultiplier));
      }
      const positions = getSatellitePositions();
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
      <Earth rotationSpeed={earthRotationSpeed} />
      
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
      
      {/* Satellites and their orbits */}
      {satellitePositions.map((sat) => {
        const position = latLngAltToPosition(sat.latitude, sat.longitude, sat.altitude);
        const info = getSatelliteInfo(sat.id);
        const radius = Math.sqrt(position[0]**2 + position[2]**2);
        
        return (
          <group key={sat.id}>
            {showOrbits && (
              <OrbitPath radius={radius} color={info?.color || '#ffffff'} />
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

// Loading component
function Loading() {
  return (
    <div className="flex items-center justify-center h-screen">
      <div className="text-white text-xl flex items-center gap-3">
        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-400"></div>
        Loading Earth texture and satellite data...
      </div>
    </div>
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
  const [earthRotationSpeed, setEarthRotationSpeed] = useState(0.005);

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

  const handleEarthRotationChange = (speed: number) => {
    setEarthRotationSpeed(speed);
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
            earthRotationSpeed={earthRotationSpeed}
          />
          <OrbitControls 
            enablePan={true}
            enableZoom={true}
            enableRotate={true}
            minDistance={2}
            maxDistance={10}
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
        earthRotationSpeed={earthRotationSpeed}
        onEarthRotationChange={handleEarthRotationChange}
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