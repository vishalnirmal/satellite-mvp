'use client';

interface ViewControlsProps {
  onViewChange: (view: string) => void;
  currentView: string;
  onToggleOrbits: () => void;
  showOrbits: boolean;
  onToggleLabels: () => void;
  showLabels: boolean;
  onToggleBeams: () => void;
  showBeams: boolean;
}

export default function ViewControls({ 
  onViewChange, 
  currentView, 
  onToggleOrbits, 
  showOrbits,
  onToggleLabels,
  showLabels,
  onToggleBeams,
  showBeams
}: ViewControlsProps) {
  const viewOptions = [
    { id: 'earth', label: '🌍 Earth View', description: 'Focus on Earth' },
    { id: 'starlink', label: '🛰️ Starlink View', description: 'Follow Starlink-6258' },
    { id: 'overview', label: '🌌 Overview', description: 'Wide view of satellite' },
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
      <div className="flex gap-4 text-xs flex-wrap">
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
        
        <label className="flex items-center gap-2 cursor-pointer hover:text-white transition-colors">
          <input
            type="checkbox"
            checked={showBeams}
            onChange={onToggleBeams}
            className="rounded accent-blue-500"
          />
          <span>Show Beams</span>
        </label>
      </div>
    </div>
  );
}
