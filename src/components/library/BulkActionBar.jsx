import React, { useState } from 'react';
import { FolderInput, Trash2, X } from 'lucide-react';

export default function BulkActionBar({
  selectedCount,
  folders,
  onMoveToFolder,
  onBulkDelete,
  onClear,
  customSecondaryAction,
}) {
  const [targetFolder, setTargetFolder] = useState('');

  if (selectedCount === 0) return null;

  const handleMove = async () => {
    await onMoveToFolder(targetFolder === 'root' || targetFolder === '' ? null : targetFolder);
    setTargetFolder('');
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#1DB954]/40 bg-[#16271d] px-4 py-3 text-xs shadow-lg">
      <div className="flex items-center gap-2.5 font-semibold text-white">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#1DB954] text-[11px] font-bold text-black">
          {selectedCount}
        </span>
        <span>selected</span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {folders && (
          <div className="flex items-center gap-1.5">
            <select
              value={targetFolder}
              onChange={(e) => setTargetFolder(e.target.value)}
              className="rounded-full border border-white/15 bg-black/50 px-3 py-1.5 text-xs text-zinc-100 outline-none"
            >
              <option value="">Move to folder...</option>
              <option value="root">Unfiled (Root Library)</option>
              {folders.map((f) => (
                <option key={f._id} value={f._id}>
                  {f.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              disabled={!targetFolder}
              onClick={handleMove}
              className="inline-flex items-center gap-1 rounded-full bg-[#1DB954] px-3.5 py-1.5 font-bold text-black transition hover:bg-[#1ed760] disabled:opacity-40"
            >
              <FolderInput className="h-3.5 w-3.5" />
              Move
            </button>
          </div>
        )}

        {customSecondaryAction}

        <button
          type="button"
          onClick={onBulkDelete}
          className="inline-flex items-center gap-1 rounded-full border border-rose-500/30 bg-rose-500/15 px-3.5 py-1.5 font-semibold text-rose-300 transition hover:bg-rose-500/25"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Safe Delete
        </button>

        <button
          type="button"
          onClick={onClear}
          className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-zinc-300 hover:bg-white/10 hover:text-white"
        >
          <X className="h-3.5 w-3.5" />
          Clear
        </button>
      </div>
    </div>
  );
}

