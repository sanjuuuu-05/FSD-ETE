import React from 'react';
import { Eye, Sparkles } from 'lucide-react';

export default function HomePreview({ sections, media }) {
  const visible = sections.filter((s) => s.visible);

  return (
    <div className="rounded-3xl border border-white/10 bg-[#0d0d11] p-5">
      <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
        <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-zinc-300 uppercase">
          <Eye className="h-3.5 w-3.5 text-[#1DB954]" />
          Live Home Preview
        </div>
        <span className="text-[11px] text-zinc-500">
          {visible.length} of {sections.length} shelves active
        </span>
      </div>

      {visible.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/10 p-8 text-center text-xs text-zinc-500">
          No sections visible. Toggle at least one section or choose a preset.
        </div>
      ) : (
        <div className="space-y-4">
          {visible.map((sec) => {
            const items = media.filter((m) => m.shelfKey === sec.id).slice(0, 4);
            return (
              <div key={sec.id} className="rounded-2xl border border-white/5 bg-[#16161b] p-3">
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-display text-xs font-bold text-white">
                    {sec.title}
                  </span>
                  <Sparkles className="h-3 w-3 text-[#1DB954]" />
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {items.map((item) => (
                    <div key={item._id} className="space-y-1">
                      <div
                        className={`aspect-square rounded-lg bg-gradient-to-br ${item.coverGradient}`}
                      />
                      <div className="truncate text-[10px] text-zinc-300">{item.title}</div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

