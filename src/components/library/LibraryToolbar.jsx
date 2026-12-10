import React, { useState } from 'react';
import { FolderPlus, ListPlus, Search } from 'lucide-react';

export default function LibraryToolbar({
  filterText,
  onFilterTextChange,
  sortBy,
  onSortByChange,
  onCreateFolder,
  onCreatePlaylist,
}) {
  const [mode, setMode] = useState(null); // 'folder' | 'playlist' | null
  const [nameInput, setNameInput] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!nameInput.trim()) return;
    if (mode === 'folder') {
      await onCreateFolder(nameInput.trim());
    } else if (mode === 'playlist') {
      await onCreatePlaylist({ title: nameInput.trim() });
    }
    setNameInput('');
    setMode(null);
  };

  return (
    <div className="space-y-3 rounded-3xl border border-white/10 bg-[#15151b] p-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Library Manager</h1>
          <p className="mt-0.5 text-xs text-zinc-400">
            Use <kbd className="rounded bg-white/10 px-1.5 py-0.5 text-[10px]">Ctrl</kbd> or{' '}
            <kbd className="rounded bg-white/10 px-1.5 py-0.5 text-[10px]">Shift</kbd> +
            click to multi-select, then drag into folders or use bulk actions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMode(mode === 'folder' ? null : 'folder')}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#1DB954] px-4 py-2 text-xs font-bold text-black transition hover:bg-[#1ed760]"
          >
            <FolderPlus className="h-3.5 w-3.5" />
            New Folder
          </button>
          <button
            type="button"
            onClick={() => setMode(mode === 'playlist' ? null : 'playlist')}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/10"
          >
            <ListPlus className="h-3.5 w-3.5" />
            New Playlist
          </button>
        </div>
      </div>

      {mode && (
        <form onSubmit={handleSubmit} className="flex flex-wrap items-center gap-2 pt-1">
          <input
            type="text"
            autoFocus
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            placeholder={mode === 'folder' ? 'Enter new folder name...' : 'Enter playlist title...'}
            className="min-w-[220px] flex-1 rounded-full border border-white/15 bg-black/50 px-4 py-2 text-xs text-white outline-none focus:border-[#1DB954]"
          />
          <button
            type="submit"
            className="rounded-full bg-white px-4 py-2 text-xs font-bold text-black hover:bg-zinc-200"
          >
            Create {mode === 'folder' ? 'Folder' : 'Playlist'}
          </button>
          <button
            type="button"
            onClick={() => {
              setMode(null);
              setNameInput('');
            }}
            className="rounded-full px-3 py-2 text-xs text-zinc-400 hover:text-white"
          >
            Cancel
          </button>
        </form>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
          <input
            type="search"
            value={filterText}
            onChange={(e) => onFilterTextChange(e.target.value)}
            placeholder="Filter playlists..."
            className="w-full rounded-full border border-white/10 bg-black/40 py-1.5 pr-3 pl-9 text-xs text-white placeholder-zinc-500 outline-none focus:border-[#1DB954]"
          />
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="text-zinc-400">Sort by:</span>
          <select
            value={sortBy}
            onChange={(e) => onSortByChange(e.target.value)}
            className="rounded-full border border-white/10 bg-[#1f1f26] px-3 py-1.5 text-xs text-zinc-200 outline-none"
          >
            <option value="title">Title (A–Z)</option>
            <option value="tracks">Track Count</option>
            <option value="type">Type</option>
            <option value="recent">Recently Updated</option>
          </select>
        </div>
      </div>
    </div>
  );
}

