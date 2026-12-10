import mongoose from 'mongoose';

const playlistSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: 'Curated collection' },
    type: {
      type: String,
      enum: ['Playlist', 'Podcast', 'Blend', 'Jam'],
      default: 'Playlist',
    },
    owner: { type: String, default: 'Sanjay R A' },
    folderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Folder',
      default: null,
    },
    tracks: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'MediaItem',
      },
    ],
    trackCount: { type: Number, default: 0 },
    durationLabel: { type: String, default: '32 min' },
    coverGradient: {
      type: String,
      default: 'from-emerald-500 to-cyan-700',
    },
    isPinned: { type: Boolean, default: false },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export default mongoose.model('Playlist', playlistSchema);

