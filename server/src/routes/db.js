const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// GET /api/db/movies - list movies (limit optional)
router.get('/movies', async (req, res) => {
  const limit = Number(req.query.limit) || 100;
  try {
    const movies = await prisma.movie.findMany({ take: limit, orderBy: { createdAt: 'desc' } });
    res.json({ movies });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// GET /api/db/movies/:id - get movie by DB id
router.get('/movies/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!id) return res.status(400).json({ error: 'id required' });
  try {
    const movie = await prisma.movie.findUnique({ where: { id } });
    if (!movie) return res.status(404).json({ error: 'not found' });
    res.json({ movie });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// POST /api/db/movies - create a new movie record
router.post('/movies', async (req, res) => {
  const { tmdbId, title, overview, posterPath, releaseDate, runtime, rawData } = req.body;
  if (!title) return res.status(400).json({ error: 'title required' });
  try {
    const movie = await prisma.movie.create({ data: {
      tmdbId: tmdbId || null,
      title,
      overview: overview || null,
      posterPath: posterPath || null,
      releaseDate: releaseDate ? new Date(releaseDate) : null,
      runtime: runtime || null,
      rawData: rawData || undefined,
    }});
    res.status(201).json({ movie });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/db/movies/:id - update movie
router.put('/movies/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!id) return res.status(400).json({ error: 'id required' });
  const { title, overview, posterPath, releaseDate, runtime, rawData } = req.body;
  try {
    const movie = await prisma.movie.update({ where: { id }, data: {
      title,
      overview,
      posterPath,
      releaseDate: releaseDate ? new Date(releaseDate) : undefined,
      runtime,
      rawData,
    }});
    res.json({ movie });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/db/movies/:id - delete movie
router.delete('/movies/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!id) return res.status(400).json({ error: 'id required' });
  try {
    await prisma.movie.delete({ where: { id } });
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
