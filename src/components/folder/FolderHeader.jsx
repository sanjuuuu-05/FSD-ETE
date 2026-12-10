import React, { useState } from 'react';
import { Check, Edit3, Folder, ListPlus, Trash2, X } from 'lucide-react';

export default function FolderHeader({
  folder,
  playlistCount,
  onRename,
  onOpenAddDialog,
  onDeleteFolder,
}) {
  const [editing, setEditing] = useState(false);
  const [nameInput, setNameInput] = useState(folder.name);

  const handleSaveRename = async (e) => {
    e.preventDefault();
    if (nameInput.trim() && nameInput.trim() !== folder.name) {
      await onRename(folder._id, nameInput.trim());
    }
    setEditing(false);
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-white/10 bg-gradient-to-r from-[#1a1a22] to-[#131318] p-6">
      <div className="flex items-center gap-4">
        <div
          className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-white/10"
          style={{ backgroundColor: `${folder.color || '#1DB954'}22` }}
        >
          <Folder className="h-8 w-8" style={{ color: folder.color || '#1DB954' }} />
        </div>

        <div>
          <span className="text-[10px] font-bold tracking-widest text-zinc-400 uppercase">
            Library Folder • {playlistCount} playlist{playlistCount === 1 ? '' : 's'}
          </span>

          {editing ? (
            <form onSubmit={handleSaveRename} className="mt-1 flex items-center gap-2">
              <input
                type="text"
                autoFocus
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="rounded-lg border border-white/20 bg-black/50 px-3 py-1 font-display text-xl font-bold text-white outline-none focus:border-[#1DB954]"
              />
              <button
                type="submit"
                className="rounded-lg bg-[#1DB954] p-1.5 text-black hover:bg-[#1ed760]"
              >
                <Check className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setNameInput(folder.name);
                  setEditing(false);
                }}
                className="rounded-lg bg-white/10 p-1.5 text-zinc-300 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </form>
          ) : (
            <div className="mt-1 flex items-center gap-2">
              <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
                {folder.name}
              </h1>
              <button
                type="button"
                onClick={() => {
                  setNameInput(folder.name);
                  setEditing(true);
                }}
                title="Rename folder"
                className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-white/10 hover:text-white"
              >
                <Edit3 className="h-4 w-4" />
              </button>
            </div>
          )}

          {folder.description && (
            <p className="mt-1 text-xs text-zinc-400">{folder.description}</p>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={onOpenAddDialog}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#1DB954] px-4 py-2 text-xs font-bold text-black transition hover:bg-[#1ed760]"
        >
          <ListPlus className="h-3.5 w-3.5" />
          Add Playlists
        </button>

        <button
          type="button"
          onClick={onDeleteFolder}
          className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/30 bg-rose-500/10 px-4 py-2 text-xs font-semibold text-rose-300 transition hover:bg-rose-500/20"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Delete Folder
        </button>
      </div>
    </div>
  );
}

