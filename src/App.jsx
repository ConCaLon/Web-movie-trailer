import React from 'react';
import { useState, useEffect } from "react";
import Header from "./components/Header";
import Banner from "./components/Banner";
import MovieList from "./components/MovieList";
import MovieSearch from "./components/MovieSearch";
import Home from "./pages/Home";
import About from "./pages/About";
import Contact from "./pages/Contact";
import { MovieProvider } from "./context/MovieProvider";
import AuthModal from './components/AuthModal';  // ✅ Đã có import

function App() {
  const [movie, setMovie] = useState([]);
  const [movieRate, setMovieRate] = useState([]);
  const [movieSearch, setMovieSearch] = useState([]);
  const [currentPage, setCurrentPage] = useState('home');

  const handleSearch = async (searchVal) =>{
    setMovieSearch([])
    try {
      const url = `https://api.themoviedb.org/3/search/movie?query=${searchVal}&include_adult=false&language=vi&page=1`;
      const options = {
        method: "GET",
        headers: {
          accept: "application/json",
          Authorization: `Bearer ${import.meta.env.VITE_API_KEY}`,
        },
      };
      const searchMovie = await fetch(url, options);
      const data = await searchMovie.json();
      setMovieSearch(data.results)
    } catch (error) {
      console.log(error)
    }
  }
  

  useEffect(() => {
    const fetchMovie = async () => {
      const options = {
        method: "GET",
        headers: {
          accept: "application/json",
          Authorization: `Bearer ${import.meta.env.VITE_API_KEY}`,
        },
      };
      const url1 =
        "https://api.themoviedb.org/3/movie/popular?language=vi&page=1";
      const url2 =
        "https://api.themoviedb.org/3/movie/top_rated?language=vi&page=1";

      const [res1, res2] = await Promise.all([
        fetch(url1, options),
        fetch(url2, options),
      ]);

      const data1 = await res1.json();
      const data2 = await res2.json();

      setMovie(data1.results);
      setMovieRate(data2.results);
    };

    fetchMovie();
  }, []);

  return (
    <>
      <MovieProvider>
        <AuthModal />
        <div className="bg-black pb-10">
          <Header onSearch={handleSearch} onNavigate={setCurrentPage} currentPage={currentPage} />
          <div>
            {currentPage === 'home' && (
              <Home movie={movie} movieRate={movieRate} movieSearch={movieSearch} />
            )}

            {currentPage === 'about' && (
              <About onNavigate={setCurrentPage} />
            )}

            {currentPage === 'contact' && (
              <Contact onNavigate={setCurrentPage} />
            )}
          </div>
        </div>
      </MovieProvider>
    </>
  );
}

export default App;