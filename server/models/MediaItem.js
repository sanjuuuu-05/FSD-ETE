import mongoose from 'mongoose';

const mediaItemSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    subtitle: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ['music', 'podcast', 'audiobook', 'mix'],
      default: 'music',
    },
    category: { type: String, default: 'Trending' },
    shelfKey: { type: String, required: true },
    durationSec: { type: Number, default: 210 },
    coverGradient: {
      type: String,
      default: 'from-emerald-500 via-teal-600 to-zinc-900',
    },
    artworkUrl: { type: String, default: '' },
    previewUrl: { type: String, default: '' },
    bpm: { type: Number, default: 118 },
    mood: { type: String, default: 'Energetic' },
    audioFreq: { type: Number, default: 220 },
    lyrics: { type: [String], default: [] },
    syncedLyrics: {
      type: [
        {
          timeSec: { type: Number, required: true },
          text: { type: String, required: true },
        },
      ],
      default: [],
    },
    songDna: {
      energy: { type: Number, default: 78 },
      danceability: { type: Number, default: 74 },
      valence: { type: Number, default: 68 },
      acousticness: { type: Number, default: 24 },
    },
  },
  { timestamps: true }
);

export default mongoose.model('MediaItem', mediaItemSchema);

