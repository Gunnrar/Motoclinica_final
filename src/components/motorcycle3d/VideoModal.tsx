import React from 'react';
import { Video, ExternalLink, X } from 'lucide-react';

export interface VideoModalState {
  isOpen: boolean;
  title: string;
  subtitle: string;
  videoId: string;
  description: string;
  cardId: number;
}

interface VideoModalProps {
  modalState: VideoModalState;
  onClose: () => void;
  onOpenFixCard?: (cardId: number) => void;
}

export const VideoModal: React.FC<VideoModalProps> = ({ modalState, onClose, onOpenFixCard }) => {
  if (!modalState.isOpen) return null;

  return (
    <div 
      className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4 sm:p-6"
      onClick={onClose}
    >
      <div 
        className="bg-slate-900 border border-slate-700 w-full max-w-3xl rounded-2xl overflow-hidden shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-5 py-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-rose-600/20 border border-rose-500/40 flex items-center justify-center text-rose-400">
              <Video className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white leading-tight">
                {modalState.title}
              </h3>
              <p className="text-[11px] text-slate-400">
                {modalState.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={`https://www.youtube.com/watch?v=${modalState.videoId}`}
              target="_blank"
              rel="noreferrer"
              className="text-xs text-slate-400 hover:text-white flex items-center gap-1 bg-slate-800 hover:bg-slate-700 px-2.5 py-1.5 rounded-md transition-colors"
            >
              Open in YouTube <ExternalLink className="w-3 h-3" />
            </a>
            <button
              onClick={onClose}
              className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* 16:9 YouTube Video Embed */}
        <div className="relative w-full bg-black" style={{ paddingBottom: '56.25%' }}>
          <iframe
            className="absolute top-0 left-0 w-full h-full"
            src={`https://www.youtube.com/embed/${modalState.videoId}?autoplay=1&rel=0&modestbranding=1`}
            title={modalState.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        </div>

        {/* Modal Footer / Navigation to Full Fix Card */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
          <span className="text-slate-400">
            {modalState.description}
          </span>
          {onOpenFixCard && (
            <button
              onClick={() => {
                const cardId = modalState.cardId;
                onClose();
                onOpenFixCard(cardId);
              }}
              className="bg-rose-600 hover:bg-rose-500 text-white font-semibold px-3 py-1.5 rounded-md flex items-center gap-1 transition-colors"
            >
              Open Complete Step-by-Step Fix Card &rarr;
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
