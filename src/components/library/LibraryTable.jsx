import React from 'react';
import { Folder, GripVertical, MoreHorizontal, Pin, Trash2 } from 'lucide-react';

export default function LibraryTable({
  playlists,
  folders,
  selectedIds,
  onRowSelect,
  onToggleCheckbox,
  onSelectAll,
  onClearSelection,
  onPinToggle,
  onRenamePlaylist,
  onDeleteSingle,
  onContextMenu,
}) {
  const folderMap = Object.fromEntries(folders.map((f) => [f._id, f]));
  const allSelected = playlists.length > 0 && selectedIds.length === playlists.length;

  const handleDragStart = (e, playlistId) => {
    const idsToDrag = selectedIds.includes(playlistId) ? selectedIds : [playlistId];
    e.dataTransfer.setData('application/x-ete-playlists', JSON.stringify(idsToDrag));
    e.dataTransfer.effectAllowed = 'move';
  };

  return (
    <div className="overflow-hidden rounded-3xl border border-white/10 bg-[#15151b]">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-white/10 text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
              <th className="w-10 px-4 py-3.5">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={() => (allSelected ? onClearSelection() : onSelectAll())}
                  aria-label="Select all playlists"
                  className="h-3.5 w-3.5 cursor-pointer accent-[#1DB954]"
                />
              </th>
              <th className="px-3 py-3.5">Title</th>
              <th className="px-3 py-3.5">Type</th>
              <th className="px-3 py-3.5">Folder</th>
              <th className="px-3 py-3.5">Tracks</th>
              <th className="px-3 py-3.5">Duration</th>
              <th className="px-4 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {playlists.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-6 py-12 text-center text-zinc-500">
                  No playlists match the current filter.
                </td>
              </tr>
            ) : (
              playlists.map((pl) => {
                const isSelected = selectedIds.includes(pl._id);
                const folder = pl.folderId ? folderMap[pl.folderId] : null;

                return (
                  <tr
                    key={pl._id}
                    draggable
                    onDragStart={(e) => handleDragStart(e, pl._id)}
                    onClick={(e) => onRowSelect(pl._id, e)}
                    onContextMenu={(e) =>
                      onContextMenu?.(e, {
                        header: pl.title,
                        items: [
                          {
                            label: pl.isPinned ? 'Unpin' : 'Pin to top',
                            icon: Pin,
                            onClick: () => onPinToggle(pl._id, !pl.isPinned),
                          },
                          {
                            label: 'Rename',
                            icon: MoreHorizontal,
                            onClick: () => {
                              const next = window.prompt('Rename playlist:', pl.title);
                              if (next && next.trim()) onRenamePlaylist(pl._id, next.trim());
                            },
                          },
                          { divider: true },
                          {
                            label: 'Delete (Undoable)',
                            icon: Trash2,
                            danger: true,
                            onClick: () => onDeleteSingle(pl._id),
                          },
                        ],
                      })
                    }
                    className={`cursor-pointer select-none transition ${
                      isSelected
                        ? 'bg-[#1DB954]/15 hover:bg-[#1DB954]/20'
                        : 'hover:bg-white/5'
                    }`}
                  >
                    <td
                      className="px-4 py-3"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleCheckbox(pl._id);
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => {}}
                        className="h-3.5 w-3.5 cursor-pointer accent-[#1DB954]"
                      />
                    </td>

                    <td className="px-3 py-3">
                      <div className="flex items-center gap-3">
                        <GripVertical className="h-3.5 w-3.5 shrink-0 cursor-grab text-zinc-600" />
                        <div
                          className={`h-9 w-9 shrink-0 rounded-lg bg-gradient-to-br ${pl.coverGradient}`}
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 font-semibold text-white">
                            <span className="truncate">{pl.title}</span>
                            {pl.isPinned && <Pin className="h-3 w-3 text-[#1DB954]" />}
                          </div>
                          <div className="truncate text-[11px] text-zinc-400">
                            {pl.description}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="px-3 py-3">
                      <span className="rounded-full bg-white/5 px-2.5 py-0.5 text-[10px] font-medium text-zinc-300">
                        {pl.type}
                      </span>
                    </td>

                    <td className="px-3 py-3">
                      {folder ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-black/30 px-2.5 py-0.5 text-[11px] text-zinc-200">
                          <Folder
                            className="h-3 w-3"
                            style={{ color: folder.color || '#1DB954' }}
                          />
                          {folder.name}
                        </span>
                      ) : (
                        <span className="text-zinc-500">Unfiled</span>
                      )}
                    </td>

                    <td className="px-3 py-3 font-mono text-zinc-300">{pl.trackCount}</td>
                    <td className="px-3 py-3 text-zinc-400">{pl.durationLabel}</td>

                    <td
                      className="px-4 py-3 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => onDeleteSingle(pl._id)}
                        title="Safe Delete"
                        className="rounded-lg p-1.5 text-zinc-500 transition hover:bg-rose-500/15 hover:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

