import mongoose from 'mongoose';

const sectionSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    title: { type: String, required: true },
    subtitle: { type: String, default: '' },
    contentType: {
      type: String,
      enum: ['music', 'podcast', 'mixed'],
      default: 'mixed',
    },
    visible: { type: Boolean, default: true },
    order: { type: Number, required: true },
  },
  { _id: false }
);

const homeLayoutSchema = new mongoose.Schema(
  {
    profileKey: { type: String, default: 'default', unique: true },
    activePreset: {
      type: String,
      enum: ['all', 'music', 'podcasts', 'focus', 'custom'],
      default: 'all',
    },
    sections: { type: [sectionSchema], default: [] },
  },
  { timestamps: true }
);

export default mongoose.model('HomeLayout', homeLayoutSchema);

