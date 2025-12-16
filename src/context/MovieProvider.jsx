import React from 'react';
import { createContext, useState } from "react";
import PropTypes from "prop-types";
import Modal from "react-modal";
import YouTube from "react-youtube";
import sampleMovies from "../data/sampleMovies";

const MovieContext = createContext();

const opts = {
  height: "390",
  width: "640",
  playerVars: {
    // https://developers.google.com/youtube/player_parameters
    autoplay: 1,
  },
};

const MovieProvider = ({ children }) => {
  const [trailerUrl, setTrailerUrl] = useState("");
  const [modalIsOpen, setIsOpen] = useState(false);
  const [movieDetails, setMovieDetails] = useState(null);

  const handleVideoTrailer = async (movieId) => {
    const apiKey = import.meta.env.VITE_API_KEY;

    // If no TMDB API key available, use local sampleMovies as a fallback
    if (!apiKey) {
      const sample = sampleMovies.find((m) => m.id === movieId) || sampleMovies.find((m) => (m.title || "").toLowerCase() === (""));
      if (sample) {
        setTrailerUrl(sample.trailerKey || "");
        setMovieDetails(sample);
        setIsOpen(true);
        return;
      }

      // if no sample found, set state to indicate no trailer
      setTrailerUrl("");
      setMovieDetails(null);
      setIsOpen(true);
      return;
    }

    const options = {
      method: "GET",
      headers: {
        accept: "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
    };

    try {
      // Fetch videos (trailer key)
      const response = await fetch(
        `https://api.themoviedb.org/3/movie/${movieId}/videos?language=en-US`,
        options
      );
      const data = await response.json();
      const key = data.results?.find((v) => v.type === "Trailer" || v.type === "Teaser")?.key || data.results?.[0]?.key;

      // Fetch movie details (title, overview, genres, release_date, poster) and credits/runtime
      const detailRes = await fetch(
        `https://api.themoviedb.org/3/movie/${movieId}?language=vi-VN&append_to_response=credits`,
        options
      );
      let details = await detailRes.json();

      // Find sample fallback by id or title
      const sample = sampleMovies.find((m) => m.id === movieId) || sampleMovies.find((m) => m.title.toLowerCase() === (details.title || "").toLowerCase());

      // Merge details with sample fallback for missing fields
      if (sample) {
        details = {
          ...sample,
          ...details,
          poster_path: details.poster_path || sample.poster_path,
          overview: details.overview || sample.overview,
          genres: (details.genres && details.genres.length) ? details.genres : sample.genres,
          release_date: details.release_date || sample.release_date,
          tagline: details.tagline || sample.tagline,
        };
      }

      // Build a longer introduction: overview + top cast + director + runtime + languages
      const cast = details.credits?.cast ? details.credits.cast.slice(0, 5).map((c) => c.name).join(", ") : null;
      const director = details.credits?.crew ? details.credits.crew.find((c) => c.job === "Director")?.name : null;
      const runtime = details.runtime || details.runtime === 0 ? details.runtime : null;
      const languages = details.spoken_languages ? details.spoken_languages.map((l) => l.name).join(", ") : null;

      const longIntroParts = [];
      if (details.overview) longIntroParts.push(details.overview);
      if (cast) longIntroParts.push(`Diễn viên chính: ${cast}`);
      if (director) longIntroParts.push(`Đạo diễn: ${director}`);
      if (runtime) longIntroParts.push(`Thời lượng: ${runtime} phút`);
      if (languages) longIntroParts.push(`Ngôn ngữ: ${languages}`);

      details.longOverview = longIntroParts.join("\n\n");

      const finalKey = key || (sample && sample.trailerKey) || null;

      setTrailerUrl(finalKey);
      setMovieDetails(details);
      setIsOpen(true);
    } catch (error) {
      console.log(error);
    }
  };

  // Keep backward compatibility: some components call handleTrailer
  const handleTrailer = handleVideoTrailer;

  return (
    <MovieContext.Provider value={{ handleVideoTrailer, handleTrailer }}>
      {children}

      <Modal
        isOpen={modalIsOpen}
        onRequestClose={() => setIsOpen(false)}
        style={{
          overlay: {
            position: "fixed",
            zIndex: 9999,
            backgroundColor: "rgba(0,0,0,0.75)",
          },
          content: {
            top: "50%",
            left: "50%",
            right: "auto",
            bottom: "auto",
            marginRight: "-50%",
            transform: "translate(-50%, -50%)",
            width: "90%",
            maxWidth: "1100px",
            maxHeight: "90%",
            overflow: "auto",
            padding: "0",
            border: "none",
            borderRadius: "8px",
            background: "transparent",
          },
        }}
        contentLabel="Trailer Detail"
      >
        <div className="bg-black text-white rounded-lg overflow-hidden">
          <div className="flex flex-col md:flex-row">
            <div className="md:w-1/3 p-4 bg-gray-900">
              {movieDetails ? (
                <>
                  <img
                    src={`${import.meta.env.VITE_IMG_URL}${movieDetails.poster_path}`}
                    alt={movieDetails.title}
                    className="w-full h-auto rounded-md mb-4 object-cover"
                  />
                  <h3 className="text-xl font-bold mb-2">{movieDetails.title}</h3>
                  <p className="text-sm text-gray-300 mb-2">{movieDetails.tagline}</p>
                  <p className="text-sm text-gray-300 mb-2">{movieDetails.release_date}</p>
                  <p className="text-sm text-gray-300 mb-2">
                    {movieDetails.genres && movieDetails.genres.map(g => g.name).join(", ")}
                  </p>
                  <p className="text-sm text-gray-200">{movieDetails.overview}</p>
                </>
              ) : (
                <p className="p-4">Đang tải thông tin...</p>
              )}
            </div>

            <div className="md:flex-1 p-4">
              <div className="flex justify-end">
                <button
                  onClick={() => setIsOpen(false)}
                  className="text-white bg-red-600 px-3 py-1 rounded"
                >
                  Đóng
                </button>
              </div>

              {trailerUrl ? (
                <div className="mt-4 flex justify-center">
                  <YouTube videoId={trailerUrl} opts={opts} />
                </div>
              ) : (
                <p className="mt-6 text-center">Không tìm thấy trailer.</p>
              )}
            </div>
          </div>
        </div>
      </Modal>
    </MovieContext.Provider>
  );
};

MovieProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

export { MovieProvider, MovieContext };