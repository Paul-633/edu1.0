const fs = require('fs').promises;
const path = require('path');
const express = require('express');
const router = express.Router();
const { ensureAuth } = require('./auth');

const DATA_FILE = path.join(__dirname, '..', 'data', 'content.json');

async function readData() {
  try {
    const raw = await fs.readFile(DATA_FILE, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    if (err.code === 'ENOENT') return [];
    throw err;
  }
}

async function writeData(data) {
  await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
}

// GET /api/pages
router.get('/pages', async (req, res) => {
  try {
    const pages = await readData();
    res.json(pages);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to read data' });
  }
});

// GET /api/pages/:id
router.get('/pages/:id', async (req, res) => {
  try {
    const pages = await readData();
    const page = pages.find(p => String(p.id) === String(req.params.id) || p.slug === req.params.id);
    if (!page) return res.status(404).json({ error: 'Not found' });
    res.json(page);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to read data' });
  }
});

// POST /api/pages (protected)
router.post('/pages', ensureAuth, async (req, res) => {
  try {
    const { title, slug, content } = req.body;
    if (!title || !slug) return res.status(400).json({ error: 'title and slug are required' });
    const pages = await readData();
    if (pages.find(p => p.slug === slug)) return res.status(409).json({ error: 'slug already exists' });
    const now = new Date().toISOString();
    const page = { id: Date.now(), title, slug, content: content || '', created_at: now, updated_at: now };
    pages.unshift(page);
    await writeData(pages);
    res.status(201).json(page);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create page' });
  }
});

// PUT /api/pages/:id (protected)
router.put('/pages/:id', ensureAuth, async (req, res) => {
  try {
    const id = req.params.id;
    const { title, slug, content } = req.body;
    const pages = await readData();
    const idx = pages.findIndex(p => String(p.id) === String(id) || p.slug === id);
    if (idx === -1) return res.status(404).json({ error: 'Not found' });
    if (slug && pages.some((p, i) => p.slug === slug && i !== idx)) return res.status(409).json({ error: 'slug already exists' });
    pages[idx].title = title ?? pages[idx].title;
    pages[idx].slug = slug ?? pages[idx].slug;
    pages[idx].content = content ?? pages[idx].content;
    pages[idx].updated_at = new Date().toISOString();
    await writeData(pages);
    res.json(pages[idx]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update page' });
  }
});

// DELETE /api/pages/:id (protected)
router.delete('/pages/:id', ensureAuth, async (req, res) => {
  try {
    const id = req.params.id;
    let pages = await readData();
    const idx = pages.findIndex(p => String(p.id) === String(id) || p.slug === id);
    if (idx === -1) return res.status(404).json({ error: 'Not found' });
    const removed = pages.splice(idx, 1)[0];
    await writeData(pages);
    res.json(removed);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete page' });
  }
});

module.exports = router;
