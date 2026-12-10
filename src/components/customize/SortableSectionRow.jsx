import React from 'react';
import { ArrowDown, ArrowUp, Eye, EyeOff, GripVertical } from 'lucide-react';

export default function SortableSectionRow({
  section,
  index,
  total,
  onToggleVisible,
  onMove,
  onDragStart,
  onDragOver,
  onDrop,
  isDragging,
}) {
  return (
    <div
      draggable
      onDragStart={() => onDragStart(index)}
      onDragOver={(e) => {
        e.preventDefault();
        onDragOver(index);
      }}
      onDrop={() => onDrop(index)}
      className={`flex items-center justify-between gap-3 rounded-2xl border p-3.5 transition ${
        isDragging
          ? 'border-[#1DB954] bg-[#1DB954]/10 opacity-75'
          : section.visible
          ? 'border-white/10 bg-[#18181e] hover:border-white/20'
          : 'border-white/5 bg-[#121216] opacity-60'
      }`}
    >
      <div className="flex min-w-0 items-center gap-3">
        <span className="cursor-grab text-zinc-500 hover:text-zinc-300" title="Drag to reorder">
          <GripVertical className="h-4 w-4" />
        </span>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="truncate font-display text-sm font-semibold text-white">
              {section.title}
            </span>
            <span className="rounded-full bg-white/5 px-2 py-0.5 text-[10px] font-medium text-zinc-400 uppercase">
              {section.contentType}
            </span>
          </div>
          {section.subtitle && (
            <p className="truncate text-xs text-zinc-400">{section.subtitle}</p>
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        <button
          type="button"
          disabled={index === 0}
          onClick={() => onMove(index, index - 1)}
          aria-label="Move section up"
          className="rounded-lg border border-white/10 p-1.5 text-zinc-300 transition hover:bg-white/10 disabled:opacity-30"
        >
          <ArrowUp className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          disabled={index === total - 1}
          onClick={() => onMove(index, index + 1)}
          aria-label="Move section down"
          className="rounded-lg border border-white/10 p-1.5 text-zinc-300 transition hover:bg-white/10 disabled:opacity-30"
        >
          <ArrowDown className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => onToggleVisible(section.id)}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
            section.visible
              ? 'bg-[#1DB954]/15 text-[#1DB954] hover:bg-[#1DB954]/25'
              : 'bg-white/5 text-zinc-400 hover:bg-white/10 hover:text-white'
          }`}
        >
          {section.visible ? (
            <>
              <Eye className="h-3.5 w-3.5" />
              Shown
            </>
          ) : (
            <>
              <EyeOff className="h-3.5 w-3.5" />
              Hidden
            </>
          )}
        </button>
      </div>
    </div>
  );
}

