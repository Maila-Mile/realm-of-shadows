const express = require('express');
const Character = require('../models/Character');
const requireAdmin = require('../middleware/auth');

const router = express.Router();
const STAT_KEYS = ['power', 'magic', 'speed', 'resolve'];

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Only let known fields through, and tidy them up.
function clean(body) {
  const b = body || {};
  const out = {};

  ['name', 'type', 'source', 'image', 'description'].forEach((key) => {
    if (b[key] !== undefined) out[key] = String(b[key]).trim();
  });

  if (b.abilities !== undefined) {
    const list = Array.isArray(b.abilities) ? b.abilities : String(b.abilities).split(/[\n,]/);
    out.abilities = list.map((a) => String(a).trim()).filter(Boolean).slice(0, 12);
  }

  if (b.stats && typeof b.stats === 'object') {
    out.stats = {};
    STAT_KEYS.forEach((key) => {
      const n = Number(b.stats[key]);
      out.stats[key] = Number.isFinite(n) ? Math.min(100, Math.max(0, Math.round(n))) : 50;
    });
  }
  return out;
}

// GET /api/characters?type=game&search=ger&sort=name
router.get('/', async (req, res, next) => {
  try {
    const { type, search, sort } = req.query;
    const filter = {};

    if (type === 'game' || type === 'animated') filter.type = type;

    if (search) {
      const rx = new RegExp(escapeRegex(String(search).slice(0, 60)), 'i');
      filter.$or = [{ name: rx }, { source: rx }];
    }

    const order = sort === 'name' ? { name: 1 } : { createdAt: -1 };
    const characters = await Character.find(filter).sort(order);
    res.json(characters);
  } catch (err) {
    next(err);
  }
});

// GET /api/characters/random  (must come before /:id)
router.get('/random', async (req, res, next) => {
  try {
    const total = await Character.countDocuments();
    if (!total) return res.status(404).json({ message: 'No characters have been added yet.' });
    const pick = await Character.findOne().skip(Math.floor(Math.random() * total));
    res.json(pick);
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const character = await Character.findById(req.params.id);
    if (!character) return res.status(404).json({ message: 'That character could not be found.' });
    res.json(character);
  } catch (err) {
    next(err);
  }
});

// ---- Admin only ----

router.post('/', requireAdmin, async (req, res, next) => {
  try {
    const created = await Character.create(clean(req.body));
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

router.put('/:id', requireAdmin, async (req, res, next) => {
  try {
    const updated = await Character.findByIdAndUpdate(req.params.id, clean(req.body), {
      new: true,
      runValidators: true,
    });
    if (!updated) return res.status(404).json({ message: 'That character could not be found.' });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', requireAdmin, async (req, res, next) => {
  try {
    const removed = await Character.findByIdAndDelete(req.params.id);
    if (!removed) return res.status(404).json({ message: 'That character could not be found.' });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
