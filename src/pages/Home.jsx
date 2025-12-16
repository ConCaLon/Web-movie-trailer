import React from 'react';
import Banner from '../components/Banner';
import MovieList from '../components/MovieList';
import MovieSearch from '../components/MovieSearch';

const Home = ({ movie, movieRate, movieSearch }) => {
  return (
    <>
      <Banner />
      {movieSearch && movieSearch.length > 0 ? (
        <MovieSearch title={"Kết quả tìm kiếm"} data={movieSearch} />
      ) : (
        <>
          <MovieList title={"Phim Hot"} data={movie} />
          <MovieList title={"Phim Đề Cử"} data={movieRate} />
        </>
      )}
    </>
  );
};

export default Home;
