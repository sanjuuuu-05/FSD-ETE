import React from 'react';
import { ListPlus, Play, Sparkles } from 'lucide-react';
import { usePlayer } from '../../context/PlayerContext';
import { useToast } from '../../context/ToastContext';
import CardHoverMenu from './CardHoverMenu';

export default function MediaCard({ item, onContextMenu }) {
  const { currentTrack, isPlaying, playTrack, addToQueue } = usePlayer();
  const { showToast } = useToast();

  const isCurrent = currentTrack?._id === item._id;

  const handleAddQueue = () => {
    addToQueue(item);
    showToast({ message: `Added "${item.title}" to queue` });
  };

  const handleOpenContext = (e) => {
    onContextMenu?.(e, {
      header: item.title,
      items: [
        { label: 'Play now', icon: Play, onClick: () => playTrack(item) },
        { label: 'Add to queue', icon: ListPlus, onClick: handleAddQueue },
        { divider: true },
        {
          label: `${item.bpm} BPM • ${item.mood}`,
          icon: Sparkles,
          onClick: () => playTrack(item),
        },
      ],
    });
  };

  return (
    <div
      onClick={() => playTrack(item)}
      onContextMenu={handleOpenContext}
      className={`media-card group relative flex cursor-pointer flex-col rounded-2xl border p-3.5 transition duration-300 hover:-translate-y-1 hover:bg-[#222229] ${
        isCurrent
          ? 'border-[#1DB954]/50 bg-[#1e2621]'
          : 'border-white/5 bg-[#18181d]'
      }`}
    >
      <div
        className={`relative mb-3.5 aspect-square w-full overflow-hidden rounded-xl bg-gradient-to-br p-3 ${item.coverGradient}`}
      >
        {item.artworkUrl && (
          <img
            src={item.artworkUrl}
            alt={item.title}
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}
        <div className="relative z-10 flex items-center justify-between">
          <span className="rounded-full bg-black/55 px-2 py-0.5 text-[10px] font-semibold tracking-wider text-white/90 uppercase backdrop-blur-sm">
            {item.type}
          </span>
          {isCurrent && isPlaying && (
            <span className="flex h-2.5 w-2.5 rounded-full bg-[#1DB954] shadow-[0_0_10px_#1DB954]" />
          )}
        </div>

        <div className="absolute right-2.5 bottom-2.5 translate-y-2 opacity-0 transition duration-200 group-hover:translate-y-0 group-hover:opacity-100">
          <CardHoverMenu
            onPlay={() => playTrack(item)}
            onAddQueue={handleAddQueue}
            onOpenMenu={handleOpenContext}
          />
        </div>
      </div>

      <h3 className="truncate font-display text-sm font-bold text-white group-hover:text-[#1DB954]">
        {item.title}
      </h3>
      <p className="mt-1 line-clamp-2 text-xs text-zinc-400">{item.subtitle}</p>
    </div>
  );
}

