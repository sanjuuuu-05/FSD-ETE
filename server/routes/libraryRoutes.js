import express from 'express';
import Folder from '../models/Folder.js';
import Playlist from '../models/Playlist.js';

const router = express.Router();

// GET /api/library — fetch all folders and active (non-deleted) playlists
router.get('/', async (req, res, next) => {
  try {
    const [folders, playlists] = await Promise.all([
      Folder.find().sort({ order: 1, createdAt: 1 }),
      Playlist.find({ deletedAt: null })
        .populate('tracks')
        .sort({ isPinned: -1, updatedAt: -1 }),
    ]);

    res.json({ folders, playlists });
  } catch (err) {
    next(err);
  }
});

// POST /api/library/folders — create a new folder
router.post('/folders', async (req, res, next) => {
  try {
    const { name, description, color } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Folder name is required' });
    }
    const count = await Folder.countDocuments();
    const folder = await Folder.create({
      name: name.trim(),
      description: description?.trim() || '',
      color: color || '#1DB954',
      order: count,
    });
    res.status(201).json({ folder });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/library/folders/:id — rename or update folder
router.patch('/folders/:id', async (req, res, next) => {
  try {
    const { name, description, color, pinned } = req.body;
    const updates = {};
    if (typeof name === 'string' && name.trim()) updates.name = name.trim();
    if (typeof description === 'string') updates.description = description.trim();
    if (typeof color === 'string') updates.color = color;
    if (typeof pinned === 'boolean') updates.pinned = pinned;

    const folder = await Folder.findByIdAndUpdate(req.params.id, updates, { new: true });
    if (!folder) return res.status(404).json({ error: 'Folder not found' });
    res.json({ folder });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/library/folders/:id — delete folder & unassign its playlists
router.delete('/folders/:id', async (req, res, next) => {
  try {
    const folder = await Folder.findByIdAndDelete(req.params.id);
    if (!folder) return res.status(404).json({ error: 'Folder not found' });

    await Playlist.updateMany({ folderId: req.params.id }, { $set: { folderId: null } });
    res.json({ deletedFolder: folder });
  } catch (err) {
    next(err);
  }
});

// POST /api/library/folders/:id/add-playlists — add multiple playlists to a folder
router.post('/folders/:id/add-playlists', async (req, res, next) => {
  try {
    const { playlistIds } = req.body;
    if (!Array.isArray(playlistIds) || playlistIds.length === 0) {
      return res.status(400).json({ error: 'playlistIds array is required' });
    }
    await Playlist.updateMany(
      { _id: { $in: playlistIds } },
      { $set: { folderId: req.params.id } }
    );
    const updated = await Playlist.find({ _id: { $in: playlistIds } }).populate('tracks');
    res.json({ playlists: updated });
  } catch (err) {
    next(err);
  }
});

// POST /api/library/folders/:id/remove-playlists — remove playlists from folder (move to Root)
router.post('/folders/:id/remove-playlists', async (req, res, next) => {
  try {
    const { playlistIds } = req.body;
    if (!Array.isArray(playlistIds) || playlistIds.length === 0) {
      return res.status(400).json({ error: 'playlistIds array is required' });
    }
    await Playlist.updateMany(
      { _id: { $in: playlistIds }, folderId: req.params.id },
      { $set: { folderId: null } }
    );
    res.json({ removedIds: playlistIds });
  } catch (err) {
    next(err);
  }
});

// POST /api/library/playlists — create a playlist
router.post('/playlists', async (req, res, next) => {
  try {
    const { title, description, type, folderId } = req.body;
    if (!title || !title.trim()) {
      return res.status(400).json({ error: 'Playlist title is required' });
    }
    const playlist = await Playlist.create({
      title: title.trim(),
      description: description?.trim() || 'Custom user playlist',
      type: type || 'Playlist',
      folderId: folderId || null,
      trackCount: 0,
      durationLabel: '0 min',
      coverGradient: 'from-emerald-500 to-cyan-700',
    });
    res.status(201).json({ playlist });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/library/playlists/:id — rename, pin, or move single playlist
router.patch('/playlists/:id', async (req, res, next) => {
  try {
    const { title, description, folderId, isPinned } = req.body;
    const updates = {};
    if (typeof title === 'string' && title.trim()) updates.title = title.trim();
    if (typeof description === 'string') updates.description = description.trim();
    if (folderId !== undefined) updates.folderId = folderId || null;
    if (typeof isPinned === 'boolean') updates.isPinned = isPinned;

    const playlist = await Playlist.findByIdAndUpdate(req.params.id, updates, { new: true }).populate('tracks');
    if (!playlist) return res.status(404).json({ error: 'Playlist not found' });
    res.json({ playlist });
  } catch (err) {
    next(err);
  }
});

// POST /api/library/playlists/bulk-move — move many playlists into targetFolderId (or null for Root)
router.post('/playlists/bulk-move', async (req, res, next) => {
  try {
    const { playlistIds, targetFolderId } = req.body;
    if (!Array.isArray(playlistIds) || playlistIds.length === 0) {
      return res.status(400).json({ error: 'playlistIds array is required' });
    }
    const previous = await Playlist.find({ _id: { $in: playlistIds } }).select('_id folderId');
    await Playlist.updateMany(
      { _id: { $in: playlistIds } },
      { $set: { folderId: targetFolderId || null } }
    );
    res.json({
      movedIds: playlistIds,
      targetFolderId: targetFolderId || null,
      previousMapping: previous.map((p) => ({ id: p._id, folderId: p.folderId })),
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/library/playlists/bulk-delete — soft delete for UndoToast support
router.post('/playlists/bulk-delete', async (req, res, next) => {
  try {
    const { playlistIds } = req.body;
    if (!Array.isArray(playlistIds) || playlistIds.length === 0) {
      return res.status(400).json({ error: 'playlistIds array is required' });
    }
    await Playlist.updateMany(
      { _id: { $in: playlistIds } },
      { $set: { deletedAt: new Date() } }
    );
    res.json({ deletedIds: playlistIds });
  } catch (err) {
    next(err);
  }
});

// POST /api/library/playlists/restore — undo soft delete
router.post('/playlists/restore', async (req, res, next) => {
  try {
    const { playlistIds } = req.body;
    if (!Array.isArray(playlistIds) || playlistIds.length === 0) {
      return res.status(400).json({ error: 'playlistIds array is required' });
    }
    await Playlist.updateMany(
      { _id: { $in: playlistIds } },
      { $set: { deletedAt: null } }
    );
    const restored = await Playlist.find({ _id: { $in: playlistIds } }).populate('tracks');
    res.json({ playlists: restored });
  } catch (err) {
    next(err);
  }
});

export default router;

