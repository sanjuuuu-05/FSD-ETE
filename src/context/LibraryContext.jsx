import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { libraryApi } from '../services/api';
import { useToast } from './ToastContext';

const LibraryContext = createContext(null);

export function LibraryProvider({ children }) {
  const [folders, setFolders] = useState([]);
  const [playlists, setPlaylists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { showToast } = useToast();

  const fetchLibrary = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await libraryApi.getLibrary();
      setFolders(data.folders || []);
      setPlaylists(data.playlists || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLibrary();
  }, [fetchLibrary]);

  const createFolder = useCallback(
    async (name, color = '#1DB954') => {
      const { folder } = await libraryApi.createFolder({ name, color });
      setFolders((prev) => [...prev, folder]);
      showToast({ message: `Created folder "${folder.name}"` });
      return folder;
    },
    [showToast]
  );

  const renameFolder = useCallback(
    async (id, name) => {
      const { folder } = await libraryApi.updateFolder(id, { name });
      setFolders((prev) => prev.map((f) => (f._id === id ? folder : f)));
      showToast({ message: `Renamed folder to "${folder.name}"` });
      return folder;
    },
    [showToast]
  );

  const deleteFolder = useCallback(
    async (id) => {
      const target = folders.find((f) => f._id === id);
      await libraryApi.deleteFolder(id);
      setFolders((prev) => prev.filter((f) => f._id !== id));
      setPlaylists((prev) =>
        prev.map((p) => (p.folderId === id ? { ...p, folderId: null } : p))
      );
      if (target) {
        showToast({ message: `Deleted folder "${target.name}" (playlists moved to Root)` });
      }
    },
    [folders, showToast]
  );

  const createPlaylist = useCallback(
    async ({ title, description, type = 'Playlist', folderId = null }) => {
      const { playlist } = await libraryApi.createPlaylist({
        title,
        description,
        type,
        folderId,
      });
      setPlaylists((prev) => [playlist, ...prev]);
      showToast({ message: `Created "${playlist.title}"` });
      return playlist;
    },
    [showToast]
  );

  const renamePlaylist = useCallback(
    async (id, title) => {
      const { playlist } = await libraryApi.updatePlaylist(id, { title });
      setPlaylists((prev) => prev.map((p) => (p._id === id ? playlist : p)));
      showToast({ message: `Renamed playlist to "${playlist.title}"` });
      return playlist;
    },
    [showToast]
  );

  const togglePinPlaylist = useCallback(async (id, isPinned) => {
    const { playlist } = await libraryApi.updatePlaylist(id, { isPinned });
    setPlaylists((prev) => prev.map((p) => (p._id === id ? playlist : p)));
  }, []);

  const bulkMovePlaylists = useCallback(
    async (playlistIds, targetFolderId) => {
      const { previousMapping } = await libraryApi.bulkMovePlaylists(
        playlistIds,
        targetFolderId
      );
      setPlaylists((prev) =>
        prev.map((p) =>
          playlistIds.includes(p._id) ? { ...p, folderId: targetFolderId || null } : p
        )
      );
      const targetFolder = folders.find((f) => f._id === targetFolderId);
      const destName = targetFolder ? targetFolder.name : 'Root Library';

      showToast({
        message: `Moved ${playlistIds.length} item${playlistIds.length > 1 ? 's' : ''} to ${destName}`,
        undoLabel: 'Undo',
        onUndo: async () => {
          // Restore previous folder mappings individually by group
          const groups = previousMapping.reduce((acc, item) => {
            const key = item.folderId || 'root';
            acc[key] = acc[key] || [];
            acc[key].push(item.id);
            return acc;
          }, {});
          await Promise.all(
            Object.entries(groups).map(([key, ids]) =>
              libraryApi.bulkMovePlaylists(ids, key === 'root' ? null : key)
            )
          );
          await fetchLibrary();
        },
      });
    },
    [fetchLibrary, folders, showToast]
  );

  const bulkDeletePlaylists = useCallback(
    async (playlistIds) => {
      await libraryApi.bulkDeletePlaylists(playlistIds);
      setPlaylists((prev) => prev.filter((p) => !playlistIds.includes(p._id)));

      showToast({
        message: `Removed ${playlistIds.length} playlist${playlistIds.length > 1 ? 's' : ''}`,
        undoLabel: 'Undo',
        onUndo: async () => {
          const { playlists: restored } = await libraryApi.restorePlaylists(playlistIds);
          setPlaylists((prev) => [...restored, ...prev]);
        },
      });
    },
    [showToast]
  );

  const addPlaylistsToFolder = useCallback(
    async (folderId, playlistIds) => {
      await libraryApi.addPlaylistsToFolder(folderId, playlistIds);
      setPlaylists((prev) =>
        prev.map((p) => (playlistIds.includes(p._id) ? { ...p, folderId } : p))
      );
      showToast({ message: `Added ${playlistIds.length} playlist(s) to folder` });
    },
    [showToast]
  );

  const removePlaylistsFromFolder = useCallback(
    async (folderId, playlistIds) => {
      await libraryApi.removePlaylistsFromFolder(folderId, playlistIds);
      setPlaylists((prev) =>
        prev.map((p) => (playlistIds.includes(p._id) ? { ...p, folderId: null } : p))
      );
      showToast({
        message: `Removed ${playlistIds.length} playlist(s) from folder`,
        undoLabel: 'Undo',
        onUndo: async () => {
          await libraryApi.addPlaylistsToFolder(folderId, playlistIds);
          setPlaylists((prev) =>
            prev.map((p) => (playlistIds.includes(p._id) ? { ...p, folderId } : p))
          );
        },
      });
    },
    [showToast]
  );

  return (
    <LibraryContext.Provider
      value={{
        folders,
        playlists,
        loading,
        error,
        fetchLibrary,
        createFolder,
        renameFolder,
        deleteFolder,
        createPlaylist,
        renamePlaylist,
        togglePinPlaylist,
        bulkMovePlaylists,
        bulkDeletePlaylists,
        addPlaylistsToFolder,
        removePlaylistsFromFolder,
      }}
    >
      {children}
    </LibraryContext.Provider>
  );
}

export function useLibrary() {
  const ctx = useContext(LibraryContext);
  if (!ctx) throw new Error('useLibrary must be used within LibraryProvider');
  return ctx;
}

