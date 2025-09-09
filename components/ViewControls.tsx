'use client';

interface ViewControlsProps {
  onViewChange: (view: string) => void;
  currentView: string;
  onToggleOrbits: () => void;
  showOrbits: boolean;
  onToggleLabels: () => void;
  showLabels: boolean;
  earthRotationSpeed: number;
  onEarthRotationChange: (speed: number) => void;
}

export default function ViewControls({ 
  onViewChange, 
  currentView, 
  onToggleOrbits, 
  showOrbits,
  onToggleLabels,
  showLabels,
  earthRotationSpeed,
  onEarthRotationChange
}: ViewControlsProps) {
  const viewOptions = [
    { id: 'earth', label: '🌍 Earth View', description: 'Focus on Earth' },
    { id: 'iss', label: '🛰️ ISS View', description: 'Follow ISS' },
    { id: 'hubble', label: '🔭 Hubble View', description: 'Follow Hubble' },
    { id: 'gps', label: '📡 GPS View', description: 'Follow GPS' },
    { id: 'overview', label: '🌌 Overview', description: 'Wide view of all satellites' },
  ];

  return (
    <div className="absolute top-4 left-1/2 transform -translate-x-1/2 glass-panel rounded-lg p-4 text-white">
      <h4 className="text-sm font-bold mb-3 flex items-center gap-2">
        <span className="text-purple-400">👁️</span>
        View Options
      </h4>
      
      {/* View Selection */}
      <div className="flex gap-2 mb-3 flex-wrap">
        {viewOptions.map((view) => (
          <button
            key={view.id}
            onClick={() => onViewChange(view.id)}
            className={`px-3 py-1 text-xs rounded transition-all duration-200 font-medium ${
              currentView === view.id
                ? 'control-button-active'
                : 'control-button-inactive'
            }`}
            title={view.description}
          >
            {view.label}
          </button>
        ))}
      </div>

      {/* Toggle Options */}
      <div className="flex gap-4 text-xs mb-3">
        <label className="flex items-center gap-2 cursor-pointer hover:text-white transition-colors">
          <input
            type="checkbox"
            checked={showOrbits}
            onChange={onToggleOrbits}
            className="rounded accent-blue-500"
          />
          <span>Show Orbits</span>
        </label>
        
        <label className="flex items-center gap-2 cursor-pointer hover:text-white transition-colors">
          <input
            type="checkbox"
            checked={showLabels}
            onChange={onToggleLabels}
            className="rounded accent-blue-500"
          />
          <span>Show Labels</span>
        </label>
      </div>

      {/* Earth Rotation Control */}
      <div className="text-xs">
        <label className="flex items-center gap-2 mb-2">
          <span className="text-green-400">🌍</span>
          <span>Earth Rotation Speed:</span>
          <span className="text-white font-mono">
            {(earthRotationSpeed * 1000).toFixed(1)}x
          </span>
        </label>
        <input
          type="range"
          min="0"
          max="0.02"
          step="0.001"
          value={earthRotationSpeed}
          onChange={(e) => onEarthRotationChange(parseFloat(e.target.value))}
          className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
        />
        <div className="flex justify-between text-xs text-gray-400 mt-1">
          <span>Slow</span>
          <span>Fast</span>
        </div>
      </div>
    </div>
  );
}
