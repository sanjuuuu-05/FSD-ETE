import React, { useState } from 'react';
import { Check, X } from 'lucide-react';

export default function AddPlaylistsDialog({
  open,
  availablePlaylists,
  onClose,
  onConfirm,
}) {
  const [chosen, setChosen] = useState([]);

  if (!open) return null;

  const toggle = (id) => {
    setChosen((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = async () => {
    if (chosen.length === 0) return;
    await onConfirm(chosen);
    setChosen([]);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-3xl border border-white/15 bg-[#18181f] p-6 shadow-2xl">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-white">
              Add Playlists to Folder
            </h2>
            <p className="text-xs text-zinc-400">
              Select one or more playlists from your library to move here.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
          {availablePlaylists.length === 0 ? (
            <p className="py-8 text-center text-xs text-zinc-500">
              All playlists are already inside this folder.
            </p>
          ) : (
            availablePlaylists.map((pl) => {
              const selected = chosen.includes(pl._id);
              return (
                <button
                  key={pl._id}
                  type="button"
                  onClick={() => toggle(pl._id)}
                  className={`flex w-full items-center justify-between rounded-xl border p-3 text-left text-xs transition ${
                    selected
                      ? 'border-[#1DB954] bg-[#1DB954]/15 text-white'
                      : 'border-white/10 bg-black/30 text-zinc-300 hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`h-8 w-8 rounded-lg bg-gradient-to-br ${pl.coverGradient}`}
                    />
                    <div>
                      <div className="font-semibold">{pl.title}</div>
                      <div className="text-[11px] text-zinc-400">
                        {pl.type} • {pl.trackCount} tracks
                      </div>
                    </div>
                  </div>
                  {selected && <Check className="h-4 w-4 text-[#1DB954]" />}
                </button>
              );
            })
          )}
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full px-4 py-2 text-xs font-semibold text-zinc-300 hover:bg-white/10"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={chosen.length === 0}
            onClick={handleSubmit}
            className="rounded-full bg-[#1DB954] px-5 py-2 text-xs font-bold text-black transition hover:bg-[#1ed760] disabled:opacity-40"
          >
            Add {chosen.length > 0 ? `(${chosen.length})` : ''}
          </button>
        </div>
      </div>
    </div>
  );
}

