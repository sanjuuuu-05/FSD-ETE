import Folder from '../models/Folder.js';
import Playlist from '../models/Playlist.js';
import MediaItem from '../models/MediaItem.js';
import HomeLayout from '../models/HomeLayout.js';

export const DEFAULT_SECTIONS = [
  {
    id: 'jump-back-in',
    title: 'Jump Back In',
    subtitle: 'Pick up right where you left off',
    contentType: 'mixed',
    visible: true,
    order: 0,
  },
  {
    id: 'made-for-you',
    title: 'Made For You',
    subtitle: 'AI-curated mixes & SongDNA blends',
    contentType: 'music',
    visible: true,
    order: 1,
  },
  {
    id: 'trending-music',
    title: 'Trending Music',
    subtitle: 'Fresh releases & high-energy tracks',
    contentType: 'music',
    visible: true,
    order: 2,
  },
  {
    id: 'top-podcasts',
    title: 'Top Podcasts & Tech Shows',
    subtitle: 'Deep dives on AI, engineering & design',
    contentType: 'podcast',
    visible: true,
    order: 3,
  },
  {
    id: 'focus-chill',
    title: 'Focus & Deep Work',
    subtitle: 'Ambient synths & lo-fi instrumentals',
    contentType: 'music',
    visible: true,
    order: 4,
  },
];

const SEED_MEDIA = [
  // Jump Back In
  {
    title: 'Midnight Synthwave',
    subtitle: 'Neon Pulse • Synthwave',
    type: 'music',
    category: 'Electronic',
    shelfKey: 'jump-back-in',
    durationSec: 214,
    coverGradient: 'from-emerald-500 via-teal-600 to-zinc-900',
    bpm: 124,
    mood: 'Focused',
    audioFreq: 220,
    lyrics: [
      'City lights hum through the rain-slicked glass',
      'Analog dreams in a digital past',
      'Frequency rising, we hold the line',
      'Chasing the pulse till the morning shine',
    ],
    songDna: { energy: 84, danceability: 79, valence: 62, acousticness: 12 },
  },
  {
    title: 'System Design Weekly',
    subtitle: 'Ep. 48 • Distributed Caching',
    type: 'podcast',
    category: 'Technology',
    shelfKey: 'jump-back-in',
    durationSec: 1840,
    coverGradient: 'from-violet-600 via-indigo-700 to-zinc-900',
    bpm: 92,
    mood: 'Insightful',
    audioFreq: 174,
    lyrics: [
      '[Host] Welcome back to System Design Weekly.',
      '[Host] Today we unpack Redis vs CDN edge caching.',
      '[Guest] Latency budgets start at the client boundary.',
    ],
    songDna: { energy: 45, danceability: 30, valence: 70, acousticness: 88 },
  },
  {
    title: 'Velvet Horizon',
    subtitle: 'Aria Vance • Indie Soul',
    type: 'music',
    category: 'Indie',
    shelfKey: 'jump-back-in',
    durationSec: 196,
    coverGradient: 'from-rose-500 via-fuchsia-600 to-zinc-900',
    bpm: 102,
    mood: 'Warm',
    audioFreq: 246.94,
    lyrics: [
      'Golden static on the radio dial',
      'Slowing down time for a little while',
      'Every chord bends to the evening tide',
    ],
    songDna: { energy: 63, danceability: 68, valence: 74, acousticness: 54 },
  },
  {
    title: 'Daily Mix 01',
    subtitle: 'Daft Punk, Justice, M83 & more',
    type: 'mix',
    category: 'Mix',
    shelfKey: 'jump-back-in',
    durationSec: 245,
    coverGradient: 'from-amber-500 via-orange-600 to-zinc-900',
    bpm: 128,
    mood: 'Uplifting',
    audioFreq: 261.63,
    lyrics: ['Instrumental electronic mix — live stem transition'],
    songDna: { energy: 91, danceability: 88, valence: 81, acousticness: 8 },
  },

  // Made For You
  {
    title: 'Discover Weekly',
    subtitle: '30 fresh picks tuned to your SongDNA',
    type: 'mix',
    category: 'AI Mix',
    shelfKey: 'made-for-you',
    durationSec: 228,
    coverGradient: 'from-cyan-500 via-blue-600 to-zinc-900',
    bpm: 116,
    mood: 'Curious',
    audioFreq: 293.66,
    lyrics: ['Curated via collaborative filtering & audio embeddings'],
    songDna: { energy: 72, danceability: 76, valence: 69, acousticness: 31 },
  },
  {
    title: 'Sanjay × Jam Blend',
    subtitle: 'Shared taste match: 94% overlap',
    type: 'mix',
    category: 'Blend',
    shelfKey: 'made-for-you',
    durationSec: 205,
    coverGradient: 'from-fuchsia-500 via-purple-600 to-zinc-900',
    bpm: 120,
    mood: 'Social',
    audioFreq: 329.63,
    lyrics: ['Dual-listener taste profile active'],
    songDna: { energy: 80, danceability: 83, valence: 77, acousticness: 19 },
  },
  {
    title: 'Release Radar',
    subtitle: 'New drops from artists you follow',
    type: 'music',
    category: 'New',
    shelfKey: 'made-for-you',
    durationSec: 189,
    coverGradient: 'from-lime-500 via-emerald-600 to-zinc-900',
    bpm: 132,
    mood: 'Energetic',
    audioFreq: 349.23,
    lyrics: ['Fresh Friday drops — mastering profile +1.2 LUFS'],
    songDna: { energy: 89, danceability: 82, valence: 71, acousticness: 14 },
  },
  {
    title: 'On Repeat',
    subtitle: 'Tracks you played 12+ times this week',
    type: 'music',
    category: 'Favorites',
    shelfKey: 'made-for-you',
    durationSec: 232,
    coverGradient: 'from-pink-500 via-rose-600 to-zinc-900',
    bpm: 114,
    mood: 'Nostalgic',
    audioFreq: 277.18,
    lyrics: ['Spinning back the melodies that stayed with you'],
    songDna: { energy: 75, danceability: 71, valence: 64, acousticness: 28 },
  },

  // Trending Music
  {
    title: 'Neon Overdrive',
    subtitle: 'Kairo • Future Bass',
    type: 'music',
    category: 'Trending',
    shelfKey: 'trending-music',
    durationSec: 198,
    coverGradient: 'from-indigo-500 via-violet-600 to-zinc-900',
    bpm: 140,
    mood: 'Hype',
    audioFreq: 392.0,
    lyrics: ['Sub-bass shaking the studio floor', 'Push the fader up for more'],
    songDna: { energy: 95, danceability: 86, valence: 79, acousticness: 5 },
  },
  {
    title: 'Solstice Echoes',
    subtitle: 'Lumina • Melodic House',
    type: 'music',
    category: 'Trending',
    shelfKey: 'trending-music',
    durationSec: 254,
    coverGradient: 'from-teal-400 via-emerald-600 to-zinc-900',
    bpm: 122,
    mood: 'Euphoric',
    audioFreq: 440.0,
    lyrics: ['Horizon opens in ultraviolet glow'],
    songDna: { energy: 82, danceability: 84, valence: 75, acousticness: 16 },
  },
  {
    title: 'Paper Planes (Acoustic)',
    subtitle: 'Noah Chen • Unplugged',
    type: 'music',
    category: 'Acoustic',
    shelfKey: 'trending-music',
    durationSec: 178,
    coverGradient: 'from-stone-400 via-amber-700 to-zinc-900',
    bpm: 88,
    mood: 'Calm',
    audioFreq: 196.0,
    lyrics: ['Wooden strings and quiet rooms', 'Softly fading afternoon'],
    songDna: { energy: 38, danceability: 45, valence: 58, acousticness: 92 },
  },
  {
    title: 'Afterglow Protocol',
    subtitle: 'Cybernetic • Techno',
    type: 'music',
    category: 'Club',
    shelfKey: 'trending-music',
    durationSec: 270,
    coverGradient: 'from-sky-500 via-indigo-700 to-zinc-900',
    bpm: 136,
    mood: 'Driving',
    audioFreq: 233.08,
    lyrics: ['Modular sequence locked at 136 BPM'],
    songDna: { energy: 93, danceability: 89, valence: 52, acousticness: 4 },
  },

  // Top Podcasts
  {
    title: 'AI Engineering Unfiltered',
    subtitle: 'Ep. 112 • Agentic Workflows in 2026',
    type: 'podcast',
    category: 'AI & ML',
    shelfKey: 'top-podcasts',
    durationSec: 2420,
    coverGradient: 'from-emerald-600 via-green-800 to-zinc-900',
    bpm: 90,
    mood: 'Analytical',
    audioFreq: 164.81,
    lyrics: ['[Podcast] Exploring multi-agent orchestration & evals'],
    songDna: { energy: 42, danceability: 25, valence: 65, acousticness: 91 },
  },
  {
    title: 'Frontend Architecture Pod',
    subtitle: 'Ep. 89 • GSAP, WebGL & 60fps UI',
    type: 'podcast',
    category: 'Web Dev',
    shelfKey: 'top-podcasts',
    durationSec: 1980,
    coverGradient: 'from-purple-600 via-fuchsia-800 to-zinc-900',
    bpm: 94,
    mood: 'Creative',
    audioFreq: 185.0,
    lyrics: ['[Podcast] Compositor-only transforms and GPU layers'],
    songDna: { energy: 48, danceability: 28, valence: 72, acousticness: 89 },
  },
  {
    title: 'MongoDB Inside Out',
    subtitle: 'Ep. 31 • Schema Design & Indexing',
    type: 'podcast',
    category: 'Databases',
    shelfKey: 'top-podcasts',
    durationSec: 1650,
    coverGradient: 'from-green-500 via-emerald-700 to-zinc-900',
    bpm: 88,
    mood: 'Practical',
    audioFreq: 155.56,
    lyrics: ['[Podcast] Embedding vs referencing in Mongoose'],
    songDna: { energy: 40, danceability: 22, valence: 67, acousticness: 90 },
  },
  {
    title: 'Design Systems Radio',
    subtitle: 'Ep. 64 • Dark Mode Ergonomics',
    type: 'podcast',
    category: 'Design',
    shelfKey: 'top-podcasts',
    durationSec: 1540,
    coverGradient: 'from-orange-500 via-red-700 to-zinc-900',
    bpm: 91,
    mood: 'Thoughtful',
    audioFreq: 207.65,
    lyrics: ['[Podcast] Contrast ratios and elevated surface tokens'],
    songDna: { energy: 44, danceability: 27, valence: 70, acousticness: 87 },
  },

  // Focus & Chill
  {
    title: 'Deep Focus Rain',
    subtitle: 'Binaural Ambient • 432 Hz',
    type: 'music',
    category: 'Focus',
    shelfKey: 'focus-chill',
    durationSec: 320,
    coverGradient: 'from-slate-500 via-cyan-800 to-zinc-900',
    bpm: 72,
    mood: 'Zen',
    audioFreq: 146.83,
    lyrics: ['Ambient focus soundscape — zero vocal distraction'],
    songDna: { energy: 22, danceability: 31, valence: 48, acousticness: 76 },
  },
  {
    title: 'Late Night Coding',
    subtitle: 'Lo-Fi Beats • Study Session',
    type: 'mix',
    category: 'Focus',
    shelfKey: 'focus-chill',
    durationSec: 210,
    coverGradient: 'from-indigo-600 via-slate-800 to-zinc-900',
    bpm: 84,
    mood: 'Chill',
    audioFreq: 196.0,
    lyrics: ['Dusty Rhodes chords & soft vinyl crackle'],
    songDna: { energy: 35, danceability: 58, valence: 55, acousticness: 68 },
  },
  {
    title: 'Nordic Piano',
    subtitle: 'Soren Lind • Minimal Classical',
    type: 'music',
    category: 'Focus',
    shelfKey: 'focus-chill',
    durationSec: 242,
    coverGradient: 'from-zinc-400 via-slate-700 to-zinc-950',
    bpm: 68,
    mood: 'Serene',
    audioFreq: 220.0,
    lyrics: ['Solo felt piano recorded in Reykjavik'],
    songDna: { energy: 18, danceability: 24, valence: 44, acousticness: 98 },
  },
  {
    title: 'Alpha Wave Drift',
    subtitle: 'Cognitive Lab • Instrumental',
    type: 'music',
    category: 'Focus',
    shelfKey: 'focus-chill',
    durationSec: 288,
    coverGradient: 'from-teal-500 via-sky-800 to-zinc-900',
    bpm: 76,
    mood: 'Flow',
    audioFreq: 174.61,
    lyrics: ['Sustained harmonic pads for flow state'],
    songDna: { energy: 27, danceability: 34, valence: 51, acousticness: 62 },
  },
];

export async function seedDatabaseIfEmpty() {
  const mediaCount = await MediaItem.countDocuments();
  let mediaItems = [];

  if (mediaCount === 0) {
    mediaItems = await MediaItem.insertMany(SEED_MEDIA);
    console.log(`[Seed] Inserted ${mediaItems.length} MediaItems`);
  } else {
    mediaItems = await MediaItem.find();
  }

  const layoutCount = await HomeLayout.countDocuments();
  if (layoutCount === 0) {
    await HomeLayout.create({
      profileKey: 'default',
      activePreset: 'all',
      sections: DEFAULT_SECTIONS,
    });
    console.log('[Seed] Created default HomeLayout');
  }

  const folderCount = await Folder.countDocuments();
  let folders = [];
  if (folderCount === 0) {
    folders = await Folder.insertMany([
      {
        name: 'Coding & Deep Work',
        description: 'Lo-fi, synthwave, and zero-distraction instrumentals',
        color: '#1DB954',
        pinned: true,
        order: 0,
      },
      {
        name: 'Tech Podcasts',
        description: 'System design, AI engineering & frontend talks',
        color: '#8B5CF6',
        pinned: true,
        order: 1,
      },
      {
        name: 'Weekend Energy',
        description: 'High-BPM electronic, house & workout mixes',
        color: '#06B6D4',
        pinned: false,
        order: 2,
      },
      {
        name: 'Imported Tracks',
        description: 'External songs & custom tracks imported via Import Studio',
        color: '#F59E0B',
        pinned: true,
        order: 3,
      },
    ]);
    console.log(`[Seed] Inserted ${folders.length} Folders`);
  } else {
    folders = await Folder.find();
    // Ensure "Imported Tracks" folder exists even on already-seeded DBs
    const hasImportedFolder = folders.some((f) => f.name === 'Imported Tracks');
    if (!hasImportedFolder) {
      const importedFolder = await Folder.create({
        name: 'Imported Tracks',
        description: 'External songs & custom tracks imported via Import Studio',
        color: '#F59E0B',
        pinned: true,
        order: folders.length,
      });
      folders.push(importedFolder);
      console.log('[Seed] Created "Imported Tracks" folder');
    }
  }

  const playlistCount = await Playlist.countDocuments();
  if (playlistCount === 0 && folders.length >= 3 && mediaItems.length > 0) {
    const musicIds = mediaItems.filter((m) => m.type !== 'podcast').map((m) => m._id);
    const podcastIds = mediaItems.filter((m) => m.type === 'podcast').map((m) => m._id);

    await Playlist.insertMany([
      {
        title: 'MERN Sprint Beats',
        description: 'High-focus synth & lo-fi for late-night builds',
        type: 'Playlist',
        owner: 'Sanjay R A',
        folderId: folders[0]._id,
        tracks: musicIds.slice(0, 5),
        trackCount: 18,
        durationLabel: '1 hr 04 min',
        coverGradient: 'from-emerald-500 to-teal-700',
        isPinned: true,
      },
      {
        title: 'Ambient Flow State',
        description: '432 Hz pads & Nordic piano',
        type: 'Playlist',
        owner: 'Sanjay R A',
        folderId: folders[0]._id,
        tracks: musicIds.slice(5, 9),
        trackCount: 12,
        durationLabel: '46 min',
        coverGradient: 'from-cyan-500 to-slate-800',
        isPinned: false,
      },
      {
        title: 'Architecture & AI Queue',
        description: 'Must-listen engineering episodes',
        type: 'Podcast',
        owner: 'Sanjay R A',
        folderId: folders[1]._id,
        tracks: podcastIds,
        trackCount: 8,
        durationLabel: '4 hr 12 min',
        coverGradient: 'from-violet-600 to-indigo-800',
        isPinned: true,
      },
      {
        title: 'Cardio Overdrive 136 BPM',
        description: 'Techno, future bass & melodic house',
        type: 'Playlist',
        owner: 'Sanjay R A',
        folderId: folders[2]._id,
        tracks: musicIds.slice(2, 7),
        trackCount: 24,
        durationLabel: '1 hr 28 min',
        coverGradient: 'from-fuchsia-500 to-purple-800',
        isPinned: false,
      },
      {
        title: 'MSAIM Class Jam',
        description: 'Collaborative blend with peers',
        type: 'Blend',
        owner: 'Sanjay R A',
        folderId: null,
        tracks: musicIds.slice(0, 4),
        trackCount: 15,
        durationLabel: '52 min',
        coverGradient: 'from-amber-500 to-rose-700',
        isPinned: true,
      },
      {
        title: 'Unsorted Liked Drops',
        description: 'Quick-saved tracks waiting to be organized',
        type: 'Playlist',
        owner: 'Sanjay R A',
        folderId: null,
        tracks: musicIds.slice(3, 8),
        trackCount: 11,
        durationLabel: '39 min',
        coverGradient: 'from-lime-500 to-emerald-800',
        isPinned: false,
      },
    ]);
    console.log('[Seed] Inserted initial Playlists');
  }
}

