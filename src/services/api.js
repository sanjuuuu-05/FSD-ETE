const API_BASE = '/api';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const homeApi = {
  getHome: () => request('/home'),
  saveLayout: (payload) =>
    request('/home/layout', { method: 'PUT', body: JSON.stringify(payload) }),
  resetLayout: () => request('/home/reset', { method: 'POST' }),
  searchMedia: (q) => request(`/home/search?q=${encodeURIComponent(q)}`),
};

export const libraryApi = {
  getLibrary: () => request('/library'),
  createFolder: (payload) =>
    request('/library/folders', { method: 'POST', body: JSON.stringify(payload) }),
  updateFolder: (id, payload) =>
    request(`/library/folders/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteFolder: (id) =>
    request(`/library/folders/${id}`, { method: 'DELETE' }),
  addPlaylistsToFolder: (id, playlistIds) =>
    request(`/library/folders/${id}/add-playlists`, {
      method: 'POST',
      body: JSON.stringify({ playlistIds }),
    }),
  removePlaylistsFromFolder: (id, playlistIds) =>
    request(`/library/folders/${id}/remove-playlists`, {
      method: 'POST',
      body: JSON.stringify({ playlistIds }),
    }),
  createPlaylist: (payload) =>
    request('/library/playlists', { method: 'POST', body: JSON.stringify(payload) }),
  updatePlaylist: (id, payload) =>
    request(`/library/playlists/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  bulkMovePlaylists: (playlistIds, targetFolderId) =>
    request('/library/playlists/bulk-move', {
      method: 'POST',
      body: JSON.stringify({ playlistIds, targetFolderId }),
    }),
  bulkDeletePlaylists: (playlistIds) =>
    request('/library/playlists/bulk-delete', {
      method: 'POST',
      body: JSON.stringify({ playlistIds }),
    }),
  restorePlaylists: (playlistIds) =>
    request('/library/playlists/restore', {
      method: 'POST',
      body: JSON.stringify({ playlistIds }),
    }),
};

export const mediaApi = {
  listMedia: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/media${qs ? `?${qs}` : ''}`);
  },
  createMedia: (payload) =>
    request('/media', { method: 'POST', body: JSON.stringify(payload) }),
  externalSearch: (q) =>
    request(`/media/external-search?q=${encodeURIComponent(q)}`),
  importExternal: (payload) =>
    request('/media/import-external', { method: 'POST', body: JSON.stringify(payload) }),
  deleteMedia: (id) =>
    request(`/media/${id}`, { method: 'DELETE' }),
  getAnalytics: () => request('/media/analytics'),
};

