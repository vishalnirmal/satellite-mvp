'use client';

import { useState, useEffect } from 'react';

interface TimeControlsProps {
  onTimeChange: (timeMultiplier: number) => void;
  onPause: () => void;
  onPlay: () => void;
  isPlaying: boolean;
  simulatedTime?: number;
}

export default function TimeControls({ onTimeChange, onPause, onPlay, isPlaying, simulatedTime }: TimeControlsProps) {
  const [timeMultiplier, setTimeMultiplier] = useState(1);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => {
      if (isPlaying) {
        setCurrentTime(new Date());
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [isPlaying]);

  const handleTimeMultiplierChange = (multiplier: number) => {
    setTimeMultiplier(multiplier);
    onTimeChange(multiplier);
  };

  const timeOptions = [
    { label: '0.1x', value: 0.1 },
    { label: '0.5x', value: 0.5 },
    { label: '1x', value: 1 },
    { label: '2x', value: 2 },
    { label: '5x', value: 5 },
    { label: '10x', value: 10 },
    { label: '100x', value: 100 },
  ];

  return (
    <div className="absolute bottom-4 right-4 glass-panel rounded-lg p-4 text-white">
      <h4 className="text-sm font-bold mb-3 flex items-center gap-2">
        <span className="text-blue-400">⏱️</span>
        Time Controls
      </h4>
      
      {/* Play/Pause Button */}
      <div className="flex items-center gap-2 mb-3">
        <button
          onClick={isPlaying ? onPause : onPlay}
          className={`control-button ${
            isPlaying 
              ? 'bg-red-600 hover:bg-red-700 text-white' 
              : 'bg-green-600 hover:bg-green-700 text-white'
          }`}
        >
          {isPlaying ? '⏸️ Pause' : '▶️ Play'}
        </button>
        <span className="text-xs text-gray-400 font-mono">
          {simulatedTime ? new Date(simulatedTime).toLocaleTimeString() : currentTime.toLocaleTimeString()}
        </span>
      </div>

      {/* Time Multiplier */}
      <div className="mb-3">
        <label className="text-xs text-gray-400 block mb-2 font-medium">Speed Multiplier</label>
        <div className="flex gap-1 flex-wrap">
          {timeOptions.map((option) => (
            <button
              key={option.value}
              onClick={() => handleTimeMultiplierChange(option.value)}
              className={`px-2 py-1 text-xs rounded transition-all duration-200 font-medium ${
                timeMultiplier === option.value
                  ? 'control-button-active'
                  : 'control-button-inactive'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* Current Status */}
      <div className="text-xs text-gray-400 space-y-1">
        <div className="flex justify-between">
          <span>Status:</span>
          <span className={isPlaying ? 'text-green-400' : 'text-red-400'}>
            {isPlaying ? 'Playing' : 'Paused'}
          </span>
        </div>
        <div className="flex justify-between">
          <span>Speed:</span>
          <span className="text-blue-400 font-mono">{timeMultiplier}x</span>
        </div>
        {simulatedTime && (
          <div className="flex justify-between">
            <span>Time Diff:</span>
            <span className="text-yellow-400 font-mono">
              {((simulatedTime - Date.now()) / 1000).toFixed(1)}s
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
