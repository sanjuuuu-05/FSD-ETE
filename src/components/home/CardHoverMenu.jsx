import React from 'react';
import { ListPlus, MoreHorizontal, Play } from 'lucide-react';

export default function CardHoverMenu({ onPlay, onAddQueue, onOpenMenu }) {
  return (
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onAddQueue?.();
        }}
        title="Add to Queue"
        className="flex h-8 w-8 items-center justify-center rounded-full bg-black/70 text-zinc-200 backdrop-blur-md transition hover:scale-105 hover:bg-black hover:text-white"
      >
        <ListPlus className="h-3.5 w-3.5" />
      </button>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onOpenMenu?.(e);
        }}
        title="More options"
        className="flex h-8 w-8 items-center justify-center rounded-full bg-black/70 text-zinc-200 backdrop-blur-md transition hover:scale-105 hover:bg-black hover:text-white"
      >
        <MoreHorizontal className="h-3.5 w-3.5" />
      </button>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onPlay?.();
        }}
        title="Play"
        className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1DB954] text-black shadow-lg shadow-black/40 transition hover:scale-110 hover:bg-[#1ed760]"
      >
        <Play className="h-4 w-4 fill-black pl-0.5" />
      </button>
    </div>
  );
}

