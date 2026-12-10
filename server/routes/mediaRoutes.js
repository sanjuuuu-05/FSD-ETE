import express from 'express';
import MediaItem from '../models/MediaItem.js';
import Playlist from '../models/Playlist.js';
import Folder from '../models/Folder.js';

const router = express.Router();

const GRADIENTS = [
  'from-emerald-500 via-teal-600 to-zinc-900',
  'from-violet-600 via-indigo-700 to-zinc-900',
  'from-cyan-500 via-blue-600 to-zinc-900',
  'from-fuchsia-500 via-purple-700 to-zinc-900',
  'from-amber-500 via-orange-600 to-zinc-900',
  'from-rose-500 via-pink-600 to-zinc-900',
];

function computeSongDnaFromSeed(seedNum = 120) {
  return {
    energy: 55 + (seedNum % 40),
    danceability: 50 + ((seedNum * 3) % 42),
    valence: 45 + ((seedNum * 7) % 45),
    acousticness: 10 + ((seedNum * 5) % 65),
  };
}

async function getOrCreateImportedPlaylist() {
  let folder = await Folder.findOne({ name: 'Imported Tracks' });
  if (!folder) {
    const count = await Folder.countDocuments();
    folder = await Folder.create({
      name: 'Imported Tracks',
      description: 'External songs & custom tracks imported via Import Studio',
      color: '#F59E0B',
      pinned: true,
      order: count,
    });
  }

  let playlist = await Playlist.findOne({
    folderId: folder._id,
    deletedAt: null,
  });
  if (!playlist) {
    playlist = await Playlist.create({
      title: 'Imported Songs',
      description: 'Auto-organized external & custom imports',
      type: 'Playlist',
      owner: 'Sanjay R A',
      folderId: folder._id,
      tracks: [],
      trackCount: 0,
      durationLabel: '0 min',
      coverGradient: 'from-amber-500 via-emerald-500 to-zinc-900',
      isPinned: true,
    });
  }
  return { folder, playlist };
}

// GET /api/media — list media items with optional filters
router.get('/', async (req, res, next) => {
  try {
    const { type, shelfKey, q } = req.query;
    const filter = {};
    if (type) filter.type = type;
    if (shelfKey) filter.shelfKey = shelfKey;
    if (q) {
      filter.$or = [
        { title: { $regex: q, $options: 'i' } },
        { subtitle: { $regex: q, $options: 'i' } },
      ];
    }
    const items = await MediaItem.find(filter).sort({ createdAt: -1 });
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

function parseLrc(lrcText = '') {
  const lines = [];
  const regex = /\[(\d{2}):(\d{2})(?:\.(\d{2,3}))?\]\s*(.*)/;
  for (const raw of lrcText.split('\n')) {
    const match = raw.match(regex);
    if (match) {
      const mins = parseInt(match[1], 10);
      const secs = parseInt(match[2], 10);
      const text = (match[4] || '').trim();
      if (text) {
        lines.push({ timeSec: mins * 60 + secs, text });
      }
    }
  }
  return lines;
}

async function fetchSyncedLyricsFromLrcLib(title, subtitle) {
  const artist = (subtitle || '').split('•')[0].trim();
  const cleanTitle = (title || '').replace(/\(.*?\)|\[.*?\]/g, '').trim();
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3500);
    const url = `https://lrclib.net/api/search?track_name=${encodeURIComponent(
      cleanTitle
    )}&artist_name=${encodeURIComponent(artist)}`;
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timeout);
    if (res.ok) {
      const data = await res.json();
      const hit = Array.isArray(data)
        ? data.find((item) => item.syncedLyrics) || data[0]
        : null;
      if (hit?.syncedLyrics) {
        const parsed = parseLrc(hit.syncedLyrics);
        if (parsed.length > 0) return parsed;
      }
      if (hit?.plainLyrics) {
        return hit.plainLyrics
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean)
          .slice(0, 24)
          .map((text, idx) => ({ timeSec: idx * 4, text }));
      }
    }
  } catch {
    // Fallback to generated timed lyrics if LRCLIB is unreachable
  }
  return null;
}

function generateTrackLyrics(title, subtitle, mood, bpm) {
  const secPerLine = Math.max(3, Math.round((60 / (bpm || 120)) * 8));
  const raw = [
    `♪ ${title}`,
    `${subtitle} • ${bpm} BPM`,
    `Feeling the ${mood.toLowerCase()} rhythm lock into the beat`,
    `Bassline rising through the dual-tone frequency`,
    `Hold the tempo steady till the chorus drops`,
    `♪ Outro — ${title}`,
  ];
  return raw.map((text, idx) => ({ timeSec: idx * secPerLine, text }));
}
// POST /api/media — insert a new song or podcast manually
router.post('/', async (req, res, next) => {
  try {
    const {
      title,
      subtitle,
      type = 'music',
      category = 'Custom',
      shelfKey = 'trending-music',
      durationSec = 210,
      bpm = 120,
      mood = 'Energetic',
      previewUrl = '',
      playlistId,
    } = req.body;

    if (!title || !title.trim() || !subtitle || !subtitle.trim()) {
      return res.status(400).json({ error: 'title and subtitle are required' });
    }

    const gradient = GRADIENTS[title.length % GRADIENTS.length];
    const synced =
      (await fetchSyncedLyricsFromLrcLib(title.trim(), subtitle.trim())) ||
      generateTrackLyrics(title.trim(), subtitle.trim(), mood, Number(bpm) || 120);

    const item = await MediaItem.create({
      title: title.trim(),
      subtitle: subtitle.trim(),
      type,
      category,
      shelfKey,
      durationSec: Number(durationSec) || 210,
      bpm: Number(bpm) || 120,
      mood,
      coverGradient: gradient,
      previewUrl: previewUrl.trim(),
      audioFreq: 180 + (Number(bpm) || 120),
      lyrics: synced.map((l) => l.text),
      syncedLyrics: synced,
      songDna: computeSongDnaFromSeed(Number(bpm) || 120),
    });

    if (playlistId) {
      await Playlist.findByIdAndUpdate(playlistId, {
        $addToSet: { tracks: item._id },
        $inc: { trackCount: 1 },
      });
    } else {
      const { playlist } = await getOrCreateImportedPlaylist();
      await Playlist.findByIdAndUpdate(playlist._id, {
        $addToSet: { tracks: item._id },
        $inc: { trackCount: 1 },
      });
    }

    res.status(201).json({ item });
  } catch (err) {
    next(err);
  }
});

// GET /api/media/external-search?q=... — query iTunes Search API (with curated fallback)
router.get('/external-search', async (req, res, next) => {
  try {
    const q = (req.query.q || 'synthwave').trim();
    let results = [];
    let source = 'iTunes Search API';

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);
      const url = `https://itunes.apple.com/search?term=${encodeURIComponent(q)}&entity=song&limit=8`;
      const response = await fetch(url, { signal: controller.signal });
      clearTimeout(timeout);

      if (response.ok) {
        const json = await response.json();
        results = (json.results || []).map((t) => ({
          externalId: String(t.trackId),
          title: t.trackName,
          subtitle: `${t.artistName} • ${t.collectionName || 'Single'}`,
          type: 'music',
          category: t.primaryGenreName || 'Pop',
          durationSec: Math.round((t.trackTimeMillis || 210000) / 1000),
          bpm: 95 + (t.trackId % 48),
          mood: t.primaryGenreName || 'Dynamic',
          artworkUrl: t.artworkUrl100 || '',
          previewUrl: t.previewUrl || '',
          source: 'iTunes',
        }));
      }
    } catch {
      // Fallback curated external catalog when offline
      source = 'Curated External Catalog (Offline Fallback)';
      results = [
        {
          externalId: `ext-${Date.now()}-1`,
          title: `${q} — Midnight Mix`,
          subtitle: 'External Artist • Studio Sessions',
          type: 'music',
          category: 'Electronic',
          durationSec: 218,
          bpm: 124,
          mood: 'Energetic',
          source: 'External Feed',
        },
        {
          externalId: `ext-${Date.now()}-2`,
          title: `${q} — Deep Dive Podcast`,
          subtitle: 'Tech & Audio • Ep. 204',
          type: 'podcast',
          category: 'Technology',
          durationSec: 1620,
          bpm: 92,
          mood: 'Insightful',
          source: 'External Feed',
        },
      ];
    }

    res.json({ source, results });
  } catch (err) {
    next(err);
  }
});

// POST /api/media/import-external — persist external tracks into MongoDB & optional playlist
router.post('/import-external', async (req, res, next) => {
  try {
    const { tracks, shelfKey = 'trending-music', playlistId } = req.body;
    if (!Array.isArray(tracks) || tracks.length === 0) {
      return res.status(400).json({ error: 'tracks array is required' });
    }

    const docs = await Promise.all(
      tracks.map(async (t, idx) => {
        const bpm = Number(t.bpm) || 118;
        const synced =
          (await fetchSyncedLyricsFromLrcLib(t.title, t.subtitle)) ||
          generateTrackLyrics(t.title, t.subtitle || 'External Import', t.mood || 'Fresh', bpm);

        return {
          title: t.title,
          subtitle: t.subtitle || 'External Import',
          type: t.type || 'music',
          category: t.category || 'Imported',
          shelfKey,
          durationSec: Number(t.durationSec) || 210,
          bpm,
          mood: t.mood || 'Fresh',
          coverGradient: GRADIENTS[(idx + t.title.length) % GRADIENTS.length],
          artworkUrl: t.artworkUrl || '',
          previewUrl: t.previewUrl || '',
          audioFreq: 180 + bpm,
          lyrics: synced.map((l) => l.text),
          syncedLyrics: synced,
          songDna: computeSongDnaFromSeed(bpm),
        };
      })
    );

    const inserted = await MediaItem.insertMany(docs);

    let targetPlaylistId = playlistId;
    if (!targetPlaylistId) {
      const { playlist } = await getOrCreateImportedPlaylist();
      targetPlaylistId = playlist._id;
    }

    await Playlist.findByIdAndUpdate(targetPlaylistId, {
      $addToSet: { tracks: { $each: inserted.map((i) => i._id) } },
      $inc: { trackCount: inserted.length },
    });

    res.status(201).json({ imported: inserted, playlistId: targetPlaylistId });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/media/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const deleted = await MediaItem.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Media item not found' });
    res.json({ deleted });
  } catch (err) {
    next(err);
  }
});

// GET /api/media/analytics — live MongoDB aggregation for the Studio page
router.get('/analytics', async (req, res, next) => {
  try {
    const [mediaCount, musicCount, podcastCount, folderCount, playlistCount, allMedia] =
      await Promise.all([
        MediaItem.countDocuments(),
        MediaItem.countDocuments({ type: 'music' }),
        MediaItem.countDocuments({ type: 'podcast' }),
        Folder.countDocuments(),
        Playlist.countDocuments({ deletedAt: null }),
        MediaItem.find().select('bpm songDna shelfKey'),
      ]);

    const avgBpm =
      allMedia.length > 0
        ? Math.round(allMedia.reduce((sum, m) => sum + (m.bpm || 120), 0) / allMedia.length)
        : 0;
    const avgEnergy =
      allMedia.length > 0
        ? Math.round(
            allMedia.reduce((sum, m) => sum + (m.songDna?.energy || 70), 0) / allMedia.length
          )
        : 0;

    res.json({
      mediaCount,
      musicCount,
      podcastCount,
      folderCount,
      playlistCount,
      avgBpm,
      avgEnergy,
    });
  } catch (err) {
    next(err);
  }
});

export default router;

