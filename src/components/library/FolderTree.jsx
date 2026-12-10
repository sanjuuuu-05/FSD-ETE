import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Folder, Layers } from 'lucide-react';

export default function FolderTree({
  folders,
  playlists,
  activeFolderFilter,
  onSelectFolderFilter,
  onDropPlaylists,
}) {
  const [dragTarget, setDragTarget] = useState(null);

  const handleDrop = (e, folderId) => {
    e.preventDefault();
    setDragTarget(null);
    const raw = e.dataTransfer.getData('application/x-ete-playlists');
    if (!raw) return;
    try {
      const ids = JSON.parse(raw);
      if (Array.isArray(ids) && ids.length > 0) {
        onDropPlaylists(ids, folderId);
      }
    } catch {
      // Ignore malformed drop payload
    }
  };

  return (
    <div className="rounded-3xl border border-white/10 bg-[#15151b] p-4">
      <div className="mb-3 px-2 text-[11px] font-bold tracking-widest text-zinc-400 uppercase">
        Folder Tree (Drop Targets)
      </div>

      <div className="space-y-1">
        <button
          type="button"
          onClick={() => onSelectFolderFilter('all')}
          className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-medium transition ${
            activeFolderFilter === 'all'
              ? 'bg-white/10 text-white'
              : 'text-zinc-300 hover:bg-white/5'
          }`}
        >
          <span className="flex items-center gap-2">
            <Layers className="h-3.5 w-3.5 text-[#1DB954]" />
            All Playlists
          </span>
          <span className="text-[11px] text-zinc-500">{playlists.length}</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectFolderFilter('root')}
          onDragOver={(e) => {
            e.preventDefault();
            setDragTarget('root');
          }}
          onDragLeave={() => setDragTarget(null)}
          onDrop={(e) => handleDrop(e, null)}
          className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-medium transition ${
            dragTarget === 'root'
              ? 'border border-[#1DB954] bg-[#1DB954]/20 text-white'
              : activeFolderFilter === 'root'
              ? 'bg-white/10 text-white'
              : 'text-zinc-300 hover:bg-white/5'
          }`}
        >
          <span className="flex items-center gap-2">
            <Folder className="h-3.5 w-3.5 text-zinc-400" />
            Unfiled (Root)
          </span>
          <span className="text-[11px] text-zinc-500">
            {playlists.filter((p) => !p.folderId).length}
          </span>
        </button>

        <div className="my-2 border-t border-white/5" />

        {folders.map((folder) => {
          const count = playlists.filter((p) => p.folderId === folder._id).length;
          return (
            <div
              key={folder._id}
              onDragOver={(e) => {
                e.preventDefault();
                setDragTarget(folder._id);
              }}
              onDragLeave={() => setDragTarget(null)}
              onDrop={(e) => handleDrop(e, folder._id)}
              className={`group flex items-center justify-between rounded-xl px-3 py-2 text-xs transition ${
                dragTarget === folder._id
                  ? 'border border-[#1DB954] bg-[#1DB954]/20 text-white'
                  : activeFolderFilter === folder._id
                  ? 'bg-white/10 font-semibold text-white'
                  : 'text-zinc-300 hover:bg-white/5'
              }`}
            >
              <button
                type="button"
                onClick={() => onSelectFolderFilter(folder._id)}
                className="flex min-w-0 flex-1 items-center gap-2 text-left"
              >
                <Folder
                  className="h-3.5 w-3.5 shrink-0"
                  style={{ color: folder.color || '#1DB954' }}
                />
                <span className="truncate">{folder.name}</span>
              </button>

              <div className="ml-2 flex shrink-0 items-center gap-1.5">
                <span className="text-[11px] text-zinc-500">{count}</span>
                <Link
                  to={`/folder/${folder._id}`}
                  title="Open Folder Page"
                  className="rounded p-1 text-zinc-500 opacity-0 transition group-hover:opacity-100 hover:bg-white/10 hover:text-white"
                >
                  <ExternalLink className="h-3 w-3" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

