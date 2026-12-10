import React from 'react';
import MediaCard from './MediaCard';

export default function ShelfSection({ section, items, onContextMenu }) {
  if (!items || items.length === 0) return null;

  return (
    <section className="shelf-section space-y-4">
      <div className="flex items-end justify-between">
        <div>
          <h2 className="font-display text-xl font-bold text-white sm:text-2xl">
            {section.title}
          </h2>
          {section.subtitle && (
            <p className="mt-0.5 text-xs text-zinc-400">{section.subtitle}</p>
          )}
        </div>
        <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[10px] font-medium text-zinc-400 uppercase">
          {section.contentType}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {items.map((item) => (
          <MediaCard key={item._id} item={item} onContextMenu={onContextMenu} />
        ))}
      </div>
    </section>
  );
}

