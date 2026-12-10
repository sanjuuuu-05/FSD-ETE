import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, FolderMinus, ListPlus, Music2, Play } from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';
import { usePlayer } from '../../context/PlayerContext';
import { useToast } from '../../context/ToastContext';
import { useMultiSelect } from '../../hooks/useMultiSelect';
import FolderHeader from './FolderHeader';
import AddPlaylistsDialog from './AddPlaylistsDialog';
import BulkActionBar from '../library/BulkActionBar';
import LibraryTable from '../library/LibraryTable';

export default function FolderView({ onContextMenu }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    folders,
    playlists,
    renameFolder,
    deleteFolder,
    renamePlaylist,
    togglePinPlaylist,
    bulkMovePlaylists,
    bulkDeletePlaylists,
    addPlaylistsToFolder,
    removePlaylistsFromFolder,
  } = useLibrary();

  const { playTrack, addToQueue } = usePlayer();
  const { showToast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);

  const folder = folders.find((f) => f._id === id);
  const folderPlaylists = useMemo(
    () => playlists.filter((p) => p.folderId === id),
    [playlists, id]
  );
  const folderTracks = useMemo(() => {
    const map = new Map();
    folderPlaylists.forEach((pl) => {
      (pl.tracks || []).forEach((t) => {
        if (t && typeof t === 'object' && t._id && !map.has(t._id)) {
          map.set(t._id, t);
        }
      });
    });
    return Array.from(map.values());
  }, [folderPlaylists]);
  const availableToAdd = useMemo(
    () => playlists.filter((p) => p.folderId !== id),
    [playlists, id]
  );

  const orderedIds = useMemo(() => folderPlaylists.map((p) => p._id), [folderPlaylists]);
  const {
    selectedIds,
    handleRowSelect,
    toggleCheckbox,
    selectAll,
    clearSelection,
  } = useMultiSelect(orderedIds);

  if (!folder) {
    return (
      <div className="space-y-4 rounded-3xl border border-white/10 bg-[#15151b] p-8 text-center">
        <p className="text-sm text-zinc-300">Folder not found.</p>
        <Link
          to="/library"
          className="inline-flex items-center gap-1.5 rounded-full bg-[#1DB954] px-4 py-2 text-xs font-bold text-black"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Library Manager
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5 pb-12">
      <Link
        to="/library"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-400 transition hover:text-white"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Library Manager
      </Link>

      <FolderHeader
        folder={folder}
        playlistCount={folderPlaylists.length}
        onRename={renameFolder}
        onOpenAddDialog={() => setDialogOpen(true)}
        onDeleteFolder={async () => {
          await deleteFolder(folder._id);
          navigate('/library');
        }}
      />

      <BulkActionBar
        selectedCount={selectedIds.length}
        folders={folders.filter((f) => f._id !== folder._id)}
        onMoveToFolder={async (targetFolderId) => {
          await bulkMovePlaylists(selectedIds, targetFolderId);
          clearSelection();
        }}
        onBulkDelete={async () => {
          await bulkDeletePlaylists(selectedIds);
          clearSelection();
        }}
        onClear={clearSelection}
        customSecondaryAction={
          <button
            type="button"
            onClick={async () => {
              await removePlaylistsFromFolder(folder._id, selectedIds);
              clearSelection();
            }}
            className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 font-semibold text-white transition hover:bg-white/20"
          >
            <FolderMinus className="h-3.5 w-3.5" />
            Remove from Folder
          </button>
        }
      />

      <LibraryTable
        playlists={folderPlaylists}
        folders={folders}
        selectedIds={selectedIds}
        onRowSelect={handleRowSelect}
        onToggleCheckbox={toggleCheckbox}
        onSelectAll={selectAll}
        onClearSelection={clearSelection}
        onPinToggle={togglePinPlaylist}
        onRenamePlaylist={renamePlaylist}
        onDeleteSingle={(pid) => removePlaylistsFromFolder(folder._id, [pid])}
        onContextMenu={onContextMenu}
      />

      {/* Individual Songs / Tracks inside this Folder */}
      <section className="space-y-3 rounded-3xl border border-white/10 bg-[#15151b] p-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Music2 className="h-4 w-4 text-[#1DB954]" />
            <h2 className="font-display text-base font-bold text-white">
              Tracks in "{folder.name}" ({folderTracks.length})
            </h2>
          </div>
          <Link
            to="/discover"
            className="text-xs font-semibold text-amber-400 hover:text-amber-300"
          >
            + Import More Songs
          </Link>
        </div>

        {folderTracks.length === 0 ? (
          <p className="py-6 text-center text-xs text-zinc-500">
            No individual tracks in this folder yet. Import songs in Import Studio or add
            playlists above.
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {folderTracks.map((track) => (
              <div
                key={track._id}
                onClick={() => playTrack(track)}
                className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-white/5 bg-black/30 p-3 transition hover:border-white/15 hover:bg-white/5"
              >
                <div className="flex min-w-0 items-center gap-3">
                  {track.artworkUrl ? (
                    <img
                      src={track.artworkUrl}
                      alt={track.title}
                      className="h-10 w-10 shrink-0 rounded-lg object-cover"
                    />
                  ) : (
                    <div
                      className={`h-10 w-10 shrink-0 rounded-lg bg-gradient-to-br ${track.coverGradient || 'from-emerald-500 to-amber-600'
                        }`}
                    />
                  )}
                  <div className="min-w-0">
                    <div className="truncate text-xs font-semibold text-white">
                      {track.title}
                    </div>
                    <div className="truncate text-[11px] text-zinc-400">
                      {track.subtitle}
                    </div>
                  </div>
                </div>

                <div
                  className="flex shrink-0 items-center gap-1.5"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={() => playTrack(track)}
                    title="Play"
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1DB954] text-black transition hover:scale-105"
                  >
                    <Play className="h-3.5 w-3.5 fill-black pl-0.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      addToQueue(track);
                      showToast({ message: `Added "${track.title}" to queue` });
                    }}
                    title="Add to Queue"
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-zinc-200 hover:bg-white/20"
                  >
                    <ListPlus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <AddPlaylistsDialog
        open={dialogOpen}
        availablePlaylists={availableToAdd}
        onClose={() => setDialogOpen(false)}
        onConfirm={(ids) => addPlaylistsToFolder(folder._id, ids)}
      />
    </div>
  );
}

