const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));
require('dotenv').config();

const BASE = process.env.EXTERNAL_API_BASE || 'https://api.themoviedb.org/3';
const KEY = process.env.EXTERNAL_API_KEY || '';

async function fetchMovie(tmdbId) {
  if (!tmdbId) throw new Error('tmdbId required');

  const url = `${BASE}/movie/${tmdbId}?append_to_response=credits,videos`;
  
  const res = await fetch(url, {
    headers: {
      accept: 'application/json',
      Authorization: KEY.startsWith('Bearer') ? KEY : `Bearer ${KEY}`,
    },
  });
  
  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`External API error: ${res.status} ${txt}`);
  }
  
  const json = await res.json();

  const videos = json.videos?.results || [];
  const trailer = videos.find((v) => v.type === 'Trailer' || v.type === 'Teaser') || videos[0];

  const cast = json.credits?.cast ? json.credits.cast.slice(0, 5).map((c) => c.name) : [];
  const director = json.credits?.crew ? json.credits.crew.find((c) => c.job === 'Director')?.name : null;

  return {
    tmdbId: json.id,
    title: json.title || json.name,
    overview: json.overview,
    tagline: json.tagline,
    posterPath: json.poster_path,
    releaseDate: json.release_date ? new Date(json.release_date) : null,
    runtime: json.runtime,
    raw: json,
    trailerKey: trailer?.key || null,
    cast,
    director,
  };
}

module.exports = { fetchMovie };