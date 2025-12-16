const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const { fetchMovie } = require('../../services/externalApi');  // ← Thêm một dấu ../
const auth = require('../middleware/auth');  // ← Giữ nguyên vì middleware cùng trong src

const prisma = new PrismaClient();
const CACHE_TTL_DAYS = Number(process.env.CACHE_TTL_DAYS || 7);

// GET /api/movies/:tmdbId - return cached or fetch from external API
router.get('/:tmdbId', async (req, res) => {
  const tmdbId = Number(req.params.tmdbId);
  if (!tmdbId) return res.status(400).json({ error: 'tmdbId required' });

  try {
    let movie = await prisma.movie.findUnique({ where: { tmdbId } });
    const now = new Date();
    const stale = movie && movie.lastFetchedAt && ((now - movie.lastFetchedAt) / (1000 * 60 * 60 * 24) < CACHE_TTL_DAYS) === false;

    if (movie && !stale) {
      return res.json({ movie });
    }

    // fetch from external API
    const data = await fetchMovie(tmdbId);

    const upsertData = {
      tmdbId: data.tmdbId,
      title: data.title,
      overview: data.overview,
      tagline: data.tagline,
      posterPath: data.posterPath,
      releaseDate: data.releaseDate,
      runtime: data.runtime,
      rawData: data.raw,
      lastFetchedAt: new Date(),
    };

    movie = await prisma.movie.upsert({
      where: { tmdbId },
      update: upsertData,
      create: upsertData,
    });

    // include trailerKey, cast, director from fetched data in response
    res.json({ movie, extra: { trailerKey: data.trailerKey, cast: data.cast, director: data.director } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// POST /api/movies/:tmdbId/favorite - toggle favorite (auth required)
router.post('/:tmdbId/favorite', auth, async (req, res) => {
  const tmdbId = Number(req.params.tmdbId);
  const userId = req.user.userId;
  if (!tmdbId) return res.status(400).json({ error: 'tmdbId required' });

  try {
    // ensure movie exists in local DB
    let movie = await prisma.movie.findUnique({ where: { tmdbId } });
    if (!movie) {
      const data = await fetchMovie(tmdbId);
      movie = await prisma.movie.create({ data: {
        tmdbId: data.tmdbId,
        title: data.title,
        overview: data.overview,
        posterPath: data.posterPath,
        rawData: data.raw,
        lastFetchedAt: new Date(),
      }});
    }

    const existing = await prisma.favorite.findUnique({ where: { userId_movieId: { userId, movieId: movie.id } } }).catch(()=>null);
    if (existing) {
      await prisma.favorite.delete({ where: { id: existing.id } });
      return res.json({ favorite: false });
    }

    await prisma.favorite.create({ data: { userId, movieId: movie.id } });
    res.json({ favorite: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
