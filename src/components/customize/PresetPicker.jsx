import React from 'react';
import { HOME_PRESETS } from '../../context/HomeLayoutContext';

export default function PresetPicker({ activePreset, onSelectPreset }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {Object.values(HOME_PRESETS).map((preset) => {
        const active = activePreset === preset.id;
        return (
          <button
            key={preset.id}
            type="button"
            onClick={() => onSelectPreset(preset.id)}
            className={`rounded-2xl border p-3.5 text-left transition ${
              active
                ? 'border-[#1DB954] bg-[#1DB954]/15'
                : 'border-white/10 bg-[#18181e] hover:border-white/20'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-display text-sm font-bold text-white">
                {preset.label}
              </span>
              {active && (
                <span className="rounded-full bg-[#1DB954] px-2 py-0.5 text-[10px] font-bold text-black">
                  Active
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-zinc-400">{preset.description}</p>
          </button>
        );
      })}
    </div>
  );
}

