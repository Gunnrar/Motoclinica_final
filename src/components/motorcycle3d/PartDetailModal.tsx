import React from 'react';
import { X, Wrench, Sparkles, Eye, ShieldCheck, Cpu, Gauge, Compass } from 'lucide-react';
import { MotorcyclePartInfo } from './motorcycleParts';

interface PartDetailModalProps {
  part: MotorcyclePartInfo | null;
  onClose: () => void;
  onFocusPart?: (part: MotorcyclePartInfo) => void;
  onOpenFixCard?: (cardId: number) => void;
}

export const PartDetailModal: React.FC<PartDetailModalProps> = ({
  part,
  onClose,
  onFocusPart,
  onOpenFixCard
}) => {
  if (!part) return null;

  const categoryColor = {
    'Chassis & Wheels': 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30',
    'Braking System': 'bg-rose-500/10 text-rose-400 border-rose-500/30',
    'Powertrain & Engine': 'bg-amber-500/10 text-amber-400 border-amber-500/30',
    'Suspension': 'bg-purple-500/10 text-purple-400 border-purple-500/30',
    'Lighting & Electrical': 'bg-blue-500/10 text-blue-400 border-blue-500/30',
    'Controls & Cockpit': 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
    'Bodywork & Frame': 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30'
  }[part.category] || 'bg-slate-500/10 text-slate-400 border-slate-500/30';

  return (
    <div 
      className="absolute bottom-4 left-4 right-4 sm:left-auto sm:right-4 sm:w-96 max-h-[85%] z-30 flex flex-col bg-slate-900/95 backdrop-blur-xl border border-slate-700/80 rounded-2xl shadow-2xl shadow-black/80 overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-200"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Header Bar */}
      <div className="relative px-5 pt-4 pb-3 border-b border-slate-800/80 bg-gradient-to-r from-slate-900 via-slate-850 to-slate-900">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${categoryColor}`}>
            {part.category}
          </span>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            title="Close Part Inspector (Esc)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <h3 className="text-base sm:text-lg font-bold text-white tracking-tight flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-rose-500 shrink-0" />
          <span>{part.name}</span>
        </h3>
        <p className="text-xs text-slate-400 mt-0.5 line-clamp-1">
          {part.tagline}
        </p>
      </div>

      {/* Scrollable Body */}
      <div className="px-5 py-4 overflow-y-auto space-y-3.5 text-xs text-slate-300 max-h-[300px]">
        {/* Description */}
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
            Component Overview
          </span>
          <p className="leading-relaxed text-slate-300 text-xs">
            {part.description}
          </p>
        </div>

        {/* Technical Specifications */}
        <div className="bg-slate-950/70 border border-slate-800/80 rounded-lg p-2.5">
          <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-rose-400 mb-1">
            <Gauge className="w-3 h-3" />
            <span>OEM Specifications</span>
          </div>
          <div className="text-[11px] font-mono text-slate-200 leading-snug">
            {part.specs}
          </div>
        </div>

        {/* Maintenance Advisory */}
        <div className="bg-amber-950/20 border border-amber-900/40 rounded-lg p-2.5">
          <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-amber-400 mb-1">
            <ShieldCheck className="w-3 h-3" />
            <span>Inspection & Service Advisory</span>
          </div>
          <p className="text-[11px] text-amber-200/90 leading-relaxed">
            {part.maintenanceTip}
          </p>
        </div>
      </div>

      {/* Footer Action Buttons */}
      <div className="px-5 py-3 border-t border-slate-800/80 bg-slate-950/60 flex items-center gap-2">
        {onFocusPart && (
          <button
            onClick={() => onFocusPart(part)}
            className="flex-1 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors border border-slate-700"
            title="Orient camera to this component"
          >
            <Compass className="w-3.5 h-3.5 text-rose-400" />
            <span>Focus Camera</span>
          </button>
        )}

        {part.fixCardId && onOpenFixCard && (
          <button
            onClick={() => onOpenFixCard(part.fixCardId!)}
            className="flex-1 px-3 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors shadow-lg shadow-rose-900/30"
            title="Open step-by-step DIY Fix Card guide"
          >
            <Wrench className="w-3.5 h-3.5" />
            <span>View Fix Card</span>
          </button>
        )}
      </div>
    </div>
  );
};
