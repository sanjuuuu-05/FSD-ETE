import React from 'react';
import { RotateCcw, X } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

export default function UndoToast() {
  const { toast, dismissToast } = useToast();

  if (!toast) return null;

  const handleUndo = async () => {
    const fn = toast.onUndo;
    dismissToast();
    if (fn) await fn();
  };

  return (
    <div className="fixed bottom-24 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-xl border border-white/15 bg-zinc-900/95 px-4 py-3 text-sm text-zinc-100 shadow-2xl backdrop-blur-xl">
      <span>{toast.message}</span>
      {toast.onUndo && (
        <button
          type="button"
          onClick={handleUndo}
          className="inline-flex items-center gap-1 rounded-full bg-[#1DB954] px-3 py-1 text-xs font-bold text-black transition hover:bg-[#1ed760]"
        >
          <RotateCcw className="h-3 w-3" />
          {toast.undoLabel || 'Undo'}
        </button>
      )}
      <button
        type="button"
        onClick={dismissToast}
        aria-label="Dismiss notification"
        className="rounded-full p-1 text-zinc-400 hover:bg-white/10 hover:text-white"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

