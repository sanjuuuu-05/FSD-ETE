import React, { useMemo, useState } from 'react';
import { useLibrary } from '../../context/LibraryContext';
import { useMultiSelect } from '../../hooks/useMultiSelect';
import LibraryToolbar from './LibraryToolbar';
import FolderTree from './FolderTree';
import BulkActionBar from './BulkActionBar';
import LibraryTable from './LibraryTable';

export default function LibraryManager({ onContextMenu }) {
  const {
    folders,
    playlists,
    loading,
    createFolder,
    createPlaylist,
    renamePlaylist,
    togglePinPlaylist,
    bulkMovePlaylists,
    bulkDeletePlaylists,
  } = useLibrary();

  const [filterText, setFilterText] = useState('');
  const [sortBy, setSortBy] = useState('recent');
  const [activeFolderFilter, setActiveFolderFilter] = useState('all');

  const visiblePlaylists = useMemo(() => {
    let list = [...playlists];
    if (activeFolderFilter === 'root') {
      list = list.filter((p) => !p.folderId);
    } else if (activeFolderFilter !== 'all') {
      list = list.filter((p) => p.folderId === activeFolderFilter);
    }

    const q = filterText.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.type.toLowerCase().includes(q)
      );
    }

    if (sortBy === 'title') {
      list.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortBy === 'tracks') {
      list.sort((a, b) => b.trackCount - a.trackCount);
    } else if (sortBy === 'type') {
      list.sort((a, b) => a.type.localeCompare(b.type));
    }
    return list;
  }, [playlists, activeFolderFilter, filterText, sortBy]);

  const orderedIds = useMemo(() => visiblePlaylists.map((p) => p._id), [visiblePlaylists]);

  const {
    selectedIds,
    handleRowSelect,
    toggleCheckbox,
    selectAll,
    clearSelection,
  } = useMultiSelect(orderedIds);

  if (loading) {
    return <div className="h-64 animate-pulse rounded-3xl bg-white/5" />;
  }

  return (
    <div className="space-y-5 pb-12">
      <LibraryToolbar
        filterText={filterText}
        onFilterTextChange={setFilterText}
        sortBy={sortBy}
        onSortByChange={setSortBy}
        onCreateFolder={createFolder}
        onCreatePlaylist={createPlaylist}
      />

      <BulkActionBar
        selectedCount={selectedIds.length}
        folders={folders}
        onMoveToFolder={async (folderId) => {
          await bulkMovePlaylists(selectedIds, folderId);
          clearSelection();
        }}
        onBulkDelete={async () => {
          await bulkDeletePlaylists(selectedIds);
          clearSelection();
        }}
        onClear={clearSelection}
      />

      <div className="grid gap-5 lg:grid-cols-12">
        <div className="lg:col-span-3">
          <FolderTree
            folders={folders}
            playlists={playlists}
            activeFolderFilter={activeFolderFilter}
            onSelectFolderFilter={setActiveFolderFilter}
            onDropPlaylists={async (ids, folderId) => {
              await bulkMovePlaylists(ids, folderId);
              clearSelection();
            }}
          />
        </div>

        <div className="lg:col-span-9">
          <LibraryTable
            playlists={visiblePlaylists}
            folders={folders}
            selectedIds={selectedIds}
            onRowSelect={handleRowSelect}
            onToggleCheckbox={toggleCheckbox}
            onSelectAll={selectAll}
            onClearSelection={clearSelection}
            onPinToggle={togglePinPlaylist}
            onRenamePlaylist={renamePlaylist}
            onDeleteSingle={(id) => bulkDeletePlaylists([id])}
            onContextMenu={onContextMenu}
          />
        </div>
      </div>
    </div>
  );
}

