import React from 'react';
import { Sparkles, CheckCircle2, Video } from 'lucide-react';
import { ShowroomFeature, CameraPresetKey, HONDA_CLICK_FEATURES } from './showroomConstants';
import { VideoModalState } from './VideoModal';

interface FeatureShelfProps {
  selectedFeatureId: string;
  onSelectFeature: (id: string, cameraPreset: CameraPresetKey) => void;
  onOpenVideoModal: (modal: Partial<VideoModalState> & { isOpen: true }) => void;
}

export const FeatureShelf: React.FC<FeatureShelfProps> = ({
  selectedFeatureId,
  onSelectFeature,
  onOpenVideoModal
}) => {
  const activeFeature = HONDA_CLICK_FEATURES.find(f => f.id === selectedFeatureId) || HONDA_CLICK_FEATURES[3];

  return (
    <div className="p-6 bg-slate-900 border-t border-slate-800">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-rose-400" />
            Exterior Design & Architecture Highlights
          </h3>
          <p className="text-xs text-slate-400">
            Select any design element to position the camera and examine factory showroom specifications.
          </p>
        </div>
        <span className="text-xs font-mono text-slate-500 hidden sm:inline-block">
          {HONDA_CLICK_FEATURES.length} Verified Components
        </span>
      </div>

      {/* Feature Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {HONDA_CLICK_FEATURES.map(feature => {
          const isSelected = selectedFeatureId === feature.id;
          return (
            <button
              key={feature.id}
              onClick={() => onSelectFeature(feature.id, feature.cameraPreset)}
              className={`text-left p-3 rounded-lg border transition-all ${
                isSelected 
                  ? 'bg-rose-950/40 border-rose-600 text-white shadow-lg' 
                  : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700 hover:bg-slate-800/50'
              }`}
            >
              <div className="flex items-center justify-between gap-1 mb-1">
                <span className={`text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.2 rounded border ${
                  isSelected ? 'bg-rose-900 text-rose-200 border-rose-700' : 'bg-slate-800 text-slate-400 border-slate-700'
                }`}>
                  {feature.category}
                </span>
                {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-rose-400 shrink-0" />}
              </div>
              <div className="text-xs font-bold truncate">
                {feature.name}
              </div>
              <div className="text-[11px] text-slate-400 line-clamp-1 mt-0.5">
                {feature.tagline}
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Feature Deep-Dive Detail Panel */}
      {activeFeature && (
        <div className="bg-slate-950 border border-slate-800 rounded-lg p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800/80 mb-3">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-rose-400 mr-2">
                {activeFeature.category} Spotlight
              </span>
              <h4 className="text-base font-extrabold text-white inline-block">
                {activeFeature.name}
              </h4>
            </div>
            <div className="text-xs text-slate-400 font-mono">
              {activeFeature.specs}
            </div>
          </div>

          <p className="text-sm text-slate-300 leading-relaxed mb-4">
            {activeFeature.description}
          </p>

          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400 pt-2 border-t border-slate-800/50">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-slate-300">Exterior Finish:</span>
              <span>Fully paneled OEM bodywork &bull; No exposed engine cuts &bull; Showroom condition</span>
            </div>
            <div className="flex items-center gap-3">
              {activeFeature.id === 'front_telescopic_fork' ? (
                <button
                  onClick={() => onOpenVideoModal({
                    isOpen: true,
                    title: 'Check Brake Operation & Disc Pads',
                    subtitle: 'Honda Click 125i • Hydraulic Disc Brake Service',
                    videoId: 'BKUnQxq3PTE',
                    description: 'Eliminates grinding metal noises (kumakayod na preno) and spongy brake lever feel.',
                    cardId: 6
                  })}
                  className="text-amber-400 hover:text-amber-300 font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <Video className="w-3.5 h-3.5" />
                  Watch Brake Service Video
                </button>
              ) : (
                <button
                  onClick={() => onOpenVideoModal({
                    isOpen: true,
                    title: 'Clean the CVT Area & Inspect Belt',
                    subtitle: 'Honda Click 125i • CVT Transmission Teardown',
                    videoId: 'c5QHteMINFA',
                    description: 'Addresses shuddering during take-off (CVT dragging/palyado) and loss of top-end speed.',
                    cardId: 10
                  })}
                  className="text-amber-400 hover:text-amber-300 font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <Video className="w-3.5 h-3.5" />
                  Watch CVT Cleaning Video
                </button>
              )}
              <button
                onClick={() => onSelectFeature(activeFeature.id, activeFeature.cameraPreset)}
                className="text-rose-400 hover:text-rose-300 font-semibold flex items-center gap-1 transition-colors"
              >
                Focus Camera View &rarr;
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
