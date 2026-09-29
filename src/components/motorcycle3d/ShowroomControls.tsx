import React from 'react';
import { RotateCcw, Play, Pause, Sun, Compass } from 'lucide-react';
import { BodyColorKey, CameraPresetKey } from './showroomConstants';

interface ShowroomControlsProps {
  bodyColor: BodyColorKey;
  setBodyColor: (color: BodyColorKey) => void;
  isRotating: boolean;
  setIsRotating: React.Dispatch<React.SetStateAction<boolean>>;
  headlightOn: boolean;
  setHeadlightOn: React.Dispatch<React.SetStateAction<boolean>>;
  cameraPreset: CameraPresetKey;
  onApplyCameraPreset: (preset: CameraPresetKey) => void;
  onResetView: () => void;
}

export const ShowroomControls: React.FC<ShowroomControlsProps> = ({
  bodyColor,
  setBodyColor,
  isRotating,
  setIsRotating,
  headlightOn,
  setHeadlightOn,
  cameraPreset,
  onApplyCameraPreset,
  onResetView
}) => {
  return (
    <>
      {/* Top Floating Action Bar inside Viewport */}
      <div className="absolute top-4 left-4 z-10 flex flex-wrap items-center gap-2">
        {/* OEM Color Finishes Selector */}
        <div className="bg-slate-950/85 backdrop-blur-md p-1.5 rounded-lg border border-slate-800 flex items-center gap-1.5 shadow-xl">
          <span className="text-[10px] uppercase font-bold text-slate-400 px-2 tracking-wider">
            Color:
          </span>
          <button
            onClick={() => setBodyColor('matte_red')}
            className={`w-6 h-6 rounded-full border-2 transition-transform ${
              bodyColor === 'matte_red' 
                ? 'border-white scale-110 shadow-md shadow-red-900/50' 
                : 'border-transparent opacity-70 hover:opacity-100'
            }`}
            style={{ backgroundColor: '#dc2626' }}
            title="Matte Sport Red"
          />
          <button
            onClick={() => setBodyColor('pearl_white')}
            className={`w-6 h-6 rounded-full border-2 transition-transform ${
              bodyColor === 'pearl_white' 
                ? 'border-rose-500 scale-110 shadow-md shadow-white/20' 
                : 'border-transparent opacity-70 hover:opacity-100'
            }`}
            style={{ backgroundColor: '#f8fafc' }}
            title="Pearl Silky White"
          />
          <button
            onClick={() => setBodyColor('matte_black')}
            className={`w-6 h-6 rounded-full border-2 transition-transform ${
              bodyColor === 'matte_black' 
                ? 'border-white scale-110 shadow-md shadow-black/80' 
                : 'border-transparent opacity-70 hover:opacity-100'
            }`}
            style={{ backgroundColor: '#18181b' }}
            title="Matte Gunpowder Black"
          />
        </div>

        {/* Turntable Auto-Rotation Toggle */}
        <button
          onClick={() => setIsRotating(prev => !prev)}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold backdrop-blur-md border flex items-center gap-1.5 transition-all shadow-lg ${
            isRotating 
              ? 'bg-rose-600/90 text-white border-rose-500 shadow-rose-900/30' 
              : 'bg-slate-950/85 text-slate-300 border-slate-800 hover:border-slate-700'
          }`}
        >
          {isRotating ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          <span>{isRotating ? 'Pause Turntable' : 'Auto-Rotate'}</span>
        </button>

        {/* LED Headlight Beam Toggle */}
        <button
          onClick={() => setHeadlightOn(prev => !prev)}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold backdrop-blur-md border flex items-center gap-1.5 transition-all shadow-lg ${
            headlightOn 
              ? 'bg-sky-600/90 text-white border-sky-400 shadow-sky-900/40' 
              : 'bg-slate-950/85 text-slate-400 border-slate-800 hover:border-slate-700'
          }`}
        >
          <Sun className="w-3.5 h-3.5" />
          <span>{headlightOn ? 'Headlight Active' : 'Headlight Off'}</span>
        </button>

        {/* Reset Camera View */}
        <button
          onClick={onResetView}
          className="p-2 rounded-lg bg-slate-950/85 text-slate-300 border border-slate-800 hover:border-slate-700 backdrop-blur-md transition-colors"
          title="Reset Camera Orientation"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Floating Camera Viewpoint Preset Buttons */}
      <div className="absolute bottom-4 right-4 z-10 hidden sm:flex items-center gap-1 bg-slate-950/85 backdrop-blur-md p-1.5 rounded-lg border border-slate-800">
        <button
          onClick={() => onApplyCameraPreset('side_profile_right')}
          className={`px-2.5 py-1 text-xs font-semibold rounded transition-colors ${
            cameraPreset === 'side_profile_right' 
              ? 'bg-rose-600 text-white' 
              : 'text-slate-400 hover:text-white'
          }`}
        >
          Right Side
        </button>
        <button
          onClick={() => onApplyCameraPreset('side_profile_left')}
          className={`px-2.5 py-1 text-xs font-semibold rounded transition-colors ${
            cameraPreset === 'side_profile_left' 
              ? 'bg-rose-600 text-white' 
              : 'text-slate-400 hover:text-white'
          }`}
        >
          Left Side
        </button>
        <button
          onClick={() => onApplyCameraPreset('front_three_quarter')}
          className={`px-2.5 py-1 text-xs font-semibold rounded transition-colors ${
            cameraPreset === 'front_three_quarter' 
              ? 'bg-rose-600 text-white' 
              : 'text-slate-400 hover:text-white'
          }`}
        >
          Front 3/4
        </button>
        <button
          onClick={() => onApplyCameraPreset('rear_three_quarter')}
          className={`px-2.5 py-1 text-xs font-semibold rounded transition-colors ${
            cameraPreset === 'rear_three_quarter' 
              ? 'bg-rose-600 text-white' 
              : 'text-slate-400 hover:text-white'
          }`}
        >
          Rear 3/4
        </button>
        <button
          onClick={() => onApplyCameraPreset('front_fascia')}
          className={`px-2.5 py-1 text-xs font-semibold rounded transition-colors ${
            cameraPreset === 'front_fascia' 
              ? 'bg-rose-600 text-white' 
              : 'text-slate-400 hover:text-white'
          }`}
        >
          Front Headlight Fascia
        </button>
      </div>

      {/* Viewport Floating Watermark / Instructions */}
      <div className="absolute bottom-4 left-4 bg-slate-950/80 backdrop-blur-md px-3 py-1.5 rounded-md border border-slate-800 text-[11px] text-slate-400 pointer-events-none flex items-center gap-3">
        <span className="flex items-center gap-1 font-medium">
          <Compass className="w-3.5 h-3.5 text-rose-400" /> Drag to rotate 360°
        </span>
        <span>&bull;</span>
        <span>Scroll wheel to zoom in/out</span>
      </div>

      {/* Specifications Overlay Badge */}
      <div className="absolute top-4 right-4 bg-slate-950/85 backdrop-blur-md border border-slate-800 p-3 rounded-lg max-w-xs text-right hidden sm:block">
        <div className="text-[10px] font-bold uppercase tracking-wider text-rose-400">
          Honda Click 125i Specifications
        </div>
        <div className="text-xs font-bold text-white mt-0.5">
          124.9cc eSP PGM-FI Liquid-Cooled
        </div>
        <div className="text-[11px] text-slate-400 mt-1">
          V-Matic Automatic &bull; 14-Inch Alloy Rims &bull; Front Hydraulic Disc &bull; Single Rear Shock
        </div>
      </div>
    </>
  );
};
