// ────────────────────────────────────────────────────────
//  Orbit9Media — Express Backend Server
//  Routes: /api/news, /api/ui, /api/articles/:id
// ────────────────────────────────────────────────────────
const express = require('express');
const cors    = require('cors');
const path    = require('path');
const { articles, longform, podcasts, ui } = require('./data/news');

const app  = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ── API: full payload for a given language ─────────────
app.get('/api/news', (req, res) => {
  const lang = req.query.lang === 'ml' ? 'ml' : 'en';

  const localize = (obj) => {
    if (!obj) return obj;
    if (typeof obj === 'string') return obj;
    if (obj[lang] !== undefined) return obj[lang];
    if (Array.isArray(obj)) return obj.map(localize);
    const out = {};
    for (const k in obj) out[k] = localize(obj[k]);
    return out;
  };

  res.json({
    lang,
    ticker:    ui.ticker[lang],
    ui:        localize(ui),
    articles:  articles.map(a => ({ ...localize(a), id: a.id, thumb: a.thumb, type: a.type, district: a.district })),
    longform:  localize(longform),
    podcasts:  podcasts.map(p => ({ ...localize(p), iconClass: p.iconClass, icon: p.icon }))
  });
});

// ── API: single article by id ──────────────────────────
app.get('/api/articles/:id', (req, res) => {
  const lang = req.query.lang === 'ml' ? 'ml' : 'en';
  const article = articles.find(a => a.id === parseInt(req.params.id));
  if (!article) return res.status(404).json({ error: 'Article not found' });

  const localize = (obj) => {
    if (!obj || typeof obj === 'string' || typeof obj === 'number') return obj;
    if (obj[lang] !== undefined) return obj[lang];
    if (Array.isArray(obj)) return obj.map(localize);
    const out = {};
    for (const k in obj) out[k] = localize(obj[k]);
    return out;
  };

  res.json({ ...localize(article), id: article.id });
});

// ── API: list of districts ─────────────────────────────
app.get('/api/districts', (req, res) => {
  const lang = req.query.lang === 'ml' ? 'ml' : 'en';
  res.json({
    all: ui.districtAll[lang],
    districts: ui.districts.map(d => d[lang])
  });
});

// ── API: articles filtered by district ────────────────
app.get('/api/news/district/:district', (req, res) => {
  const lang     = req.query.lang === 'ml' ? 'ml' : 'en';
  const district = req.params.district;
  const filtered = articles.filter(a =>
    a.district.toLowerCase() === district.toLowerCase() || district.toLowerCase() === 'all'
  );
  res.json({ lang, count: filtered.length, articles: filtered });
});

// ── Serve frontend for all other routes ───────────────
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`\n🌿 Orbit9Media server running at http://localhost:${PORT}`);
  console.log(`   API (English):  http://localhost:${PORT}/api/news?lang=en`);
  console.log(`   API (Malayalam):http://localhost:${PORT}/api/news?lang=ml\n`);
});
