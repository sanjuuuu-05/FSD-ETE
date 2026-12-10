import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Folder,
  FolderPlus,
  Library,
  ListMusic,
  Pin,
  Plus,
  SlidersHorizontal,
} from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';

export default function LibrarySidebar() {
  const { folders, playlists, createFolder, bulkMovePlaylists } = useLibrary();
  const navigate = useNavigate();
  const [creatingFolder, setCreatingFolder] = useState(false);
  const [folderName, setFolderName] = useState('');
  const [dragOverId, setDragOverId] = useState(null);

  const handleCreateFolder = async (e) => {
    e.preventDefault();
    if (!folderName.trim()) return;
    const created = await createFolder(folderName.trim());
    setFolderName('');
    setCreatingFolder(false);
    navigate(`/folder/${created._id}`);
  };

  const handleDropOnFolder = async (e, folderId) => {
    e.preventDefault();
    setDragOverId(null);
    const raw = e.dataTransfer.getData('application/x-ete-playlists');
    if (!raw) return;
    try {
      const ids = JSON.parse(raw);
      if (Array.isArray(ids) && ids.length > 0) {
        await bulkMovePlaylists(ids, folderId);
      }
    } catch {
      // Ignore malformed drop payload
    }
  };

  return (
    <aside className="hidden w-64 shrink-0 flex-col gap-2 border-r border-white/5 bg-[#121215] p-3 lg:flex">
      {/* Header + Visible New Folder Button */}
      <div className="flex items-center justify-between px-2 py-1.5">
        <NavLink
          to="/library"
          className="flex items-center gap-2 text-sm font-bold text-zinc-200 transition hover:text-white"
        >
          <Library className="h-4 w-4 text-[#1DB954]" />
          <span>Your Library</span>
        </NavLink>

        <button
          type="button"
          onClick={() => setCreatingFolder((v) => !v)}
          title="New Folder"
          className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-zinc-200 transition hover:bg-[#1DB954] hover:text-black"
        >
          <FolderPlus className="h-3.5 w-3.5" />
          New
        </button>
      </div>

      {creatingFolder && (
        <form onSubmit={handleCreateFolder} className="flex gap-1.5 px-1 pb-1">
          <input
            type="text"
            autoFocus
            value={folderName}
            onChange={(e) => setFolderName(e.target.value)}
            placeholder="Folder name..."
            className="min-w-0 flex-1 rounded-lg border border-white/15 bg-black/50 px-2.5 py-1.5 text-xs text-white outline-none focus:border-[#1DB954]"
          />
          <button
            type="submit"
            className="rounded-lg bg-[#1DB954] px-2.5 py-1 text-xs font-bold text-black hover:bg-[#1ed760]"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </form>
      )}

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-1.5 px-1">
        <NavLink
          to="/customize"
          className={({ isActive }) =>
            `flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-[11px] font-semibold transition ${
              isActive
                ? 'bg-[#1DB954]/20 text-[#1DB954]'
                : 'bg-white/5 text-zinc-300 hover:bg-white/10'
            }`
          }
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          Home Mode
        </NavLink>
        <NavLink
          to="/library"
          className={({ isActive }) =>
            `flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-[11px] font-semibold transition ${
              isActive
                ? 'bg-[#1DB954]/20 text-[#1DB954]'
                : 'bg-white/5 text-zinc-300 hover:bg-white/10'
            }`
          }
        >
          <ListMusic className="h-3.5 w-3.5" />
          Manager
        </NavLink>
      </div>

      {/* Folders List (Drag-and-drop targets) */}
      <div className="mt-2 flex-1 space-y-1 overflow-y-auto pr-1">
        <div className="px-2 pb-1 text-[10px] font-bold tracking-widest text-zinc-500 uppercase">
          Folders ({folders.length})
        </div>
        {folders.map((folder) => {
          const count = playlists.filter((p) => p.folderId === folder._id).length;
          return (
            <NavLink
              key={folder._id}
              to={`/folder/${folder._id}`}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverId(folder._id);
              }}
              onDragLeave={() => setDragOverId(null)}
              onDrop={(e) => handleDropOnFolder(e, folder._id)}
              className={({ isActive }) =>
                `group flex items-center justify-between rounded-xl px-2.5 py-2 text-xs transition ${
                  dragOverId === folder._id
                    ? 'border border-[#1DB954] bg-[#1DB954]/20 text-white'
                    : isActive
                    ? 'bg-white/10 font-semibold text-white'
                    : 'text-zinc-300 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg"
                  style={{ backgroundColor: `${folder.color || '#1DB954'}22` }}
                >
                  <Folder
                    className="h-3.5 w-3.5"
                    style={{ color: folder.color || '#1DB954' }}
                  />
                </span>
                <span className="truncate">{folder.name}</span>
              </div>
              <span className="ml-2 shrink-0 text-[11px] text-zinc-500">{count}</span>
            </NavLink>
          );
        })}

        <div className="px-2 pt-3 pb-1 text-[10px] font-bold tracking-widest text-zinc-500 uppercase">
          Pinned & Recent
        </div>
        {playlists.slice(0, 6).map((pl) => (
          <div
            key={pl._id}
            draggable
            onDragStart={(e) =>
              e.dataTransfer.setData('application/x-ete-playlists', JSON.stringify([pl._id]))
            }
            onClick={() => navigate(pl.folderId ? `/folder/${pl.folderId}` : '/library')}
            className="flex cursor-pointer items-center justify-between rounded-xl px-2.5 py-2 text-xs text-zinc-300 transition hover:bg-white/5 hover:text-white"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <div
                className={`h-7 w-7 shrink-0 rounded-md bg-gradient-to-br ${pl.coverGradient}`}
              />
              <div className="min-w-0">
                <div className="truncate font-medium text-zinc-200">{pl.title}</div>
                <div className="truncate text-[10px] text-zinc-500">
                  {pl.type} • {pl.trackCount} tracks
                </div>
              </div>
            </div>
            {pl.isPinned && <Pin className="h-3 w-3 shrink-0 text-[#1DB954]" />}
          </div>
        ))}
      </div>
    </aside>
  );
}

