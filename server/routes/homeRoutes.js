import express from 'express';
import HomeLayout from '../models/HomeLayout.js';
import MediaItem from '../models/MediaItem.js';
import { DEFAULT_SECTIONS } from '../seed/seedData.js';

const router = express.Router();

// GET /api/home — return persisted layout + media grouped by shelfKey
router.get('/', async (req, res, next) => {
  try {
    let layout = await HomeLayout.findOne({ profileKey: 'default' });
    if (!layout) {
      layout = await HomeLayout.create({
        profileKey: 'default',
        activePreset: 'all',
        sections: DEFAULT_SECTIONS,
      });
    }

    const media = await MediaItem.find().sort({ createdAt: 1 });
    res.json({
      layout,
      media,
    });
  } catch (err) {
    next(err);
  }
});

// PUT /api/home/layout — persist custom section order, visibility, and preset
router.put('/layout', async (req, res, next) => {
  try {
    const { activePreset, sections } = req.body;
    if (!Array.isArray(sections)) {
      return res.status(400).json({ error: 'sections array is required' });
    }

    const sanitizedSections = sections.map((sec, idx) => ({
      id: sec.id,
      title: sec.title,
      subtitle: sec.subtitle || '',
      contentType: sec.contentType || 'mixed',
      visible: Boolean(sec.visible),
      order: typeof sec.order === 'number' ? sec.order : idx,
    }));

    const layout = await HomeLayout.findOneAndUpdate(
      { profileKey: 'default' },
      {
        activePreset: activePreset || 'custom',
        sections: sanitizedSections,
      },
      { new: true, upsert: true }
    );

    res.json({ layout });
  } catch (err) {
    next(err);
  }
});

// POST /api/home/reset — restore default Home Screen Control layout
router.post('/reset', async (req, res, next) => {
  try {
    const layout = await HomeLayout.findOneAndUpdate(
      { profileKey: 'default' },
      {
        activePreset: 'all',
        sections: DEFAULT_SECTIONS,
      },
      { new: true, upsert: true }
    );
    res.json({ layout });
  } catch (err) {
    next(err);
  }
});

// GET /api/home/search?q=...
router.get('/search', async (req, res, next) => {
  try {
    const q = (req.query.q || '').trim();
    const filter = q
      ? {
          $or: [
            { title: { $regex: q, $options: 'i' } },
            { subtitle: { $regex: q, $options: 'i' } },
            { category: { $regex: q, $options: 'i' } },
          ],
        }
      : {};
    const items = await MediaItem.find(filter).limit(30);
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

export default router;

