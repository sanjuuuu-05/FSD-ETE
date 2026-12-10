import React from 'react';
import { HOME_PRESETS } from '../../context/HomeLayoutContext';

export default function FilterChips({ activePreset, onSelectPreset }) {
  const presets = Object.values(HOME_PRESETS);

  return (
    <div className="flex flex-wrap items-center gap-2">
      {presets.map((preset) => {
        const active = activePreset === preset.id;
        return (
          <button
            key={preset.id}
            type="button"
            onClick={() => onSelectPreset(preset.id)}
            title={preset.description}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              active
                ? 'bg-[#1DB954] text-black shadow-md shadow-[#1DB954]/20'
                : 'bg-white/10 text-zinc-200 hover:bg-white/15'
            }`}
          >
            {preset.label}
          </button>
        );
      })}
    </div>
  );
}

