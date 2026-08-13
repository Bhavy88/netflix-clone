import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import HeroBanner from '../components/HeroBanner';
import MovieRow from '../components/MovieRow';
import MovieModal from '../components/MovieModal';
import Footer from '../components/Footer';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';
import tmdbService from '../services/tmdbService';

const Home = () => {
  const [heroItem, setHeroItem] = useState(null);
  const [trending, setTrending] = useState([]);
  const [popularMovies, setPopularMovies] = useState([]);
  const [popularTv, setPopularTv] = useState([]);
  const [topRatedMovies, setTopRatedMovies] = useState([]);
  const [topRatedTv, setTopRatedTv] = useState([]);
  const [actionMovies, setActionMovies] = useState([]);
  const [comedyMovies, setComedyMovies] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Modal State
  const [selectedItem, setSelectedItem] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [trailerKey, setTrailerKey] = useState(null);

  // Local Watchlist State for UI feedback
  const [myListIds, setMyListIds] = useState(() => {
    const saved = localStorage.getItem('netstream_my_list');
    return saved ? JSON.parse(saved) : [];
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [
        trendingRes,
        popMoviesRes,
        popTvRes,
        topMoviesRes,
        topTvRes,
        actionRes,
        comedyRes,
      ] = await Promise.all([
        tmdbService.getTrending('all', 'week'),
        tmdbService.getPopularMovies(),
        tmdbService.getPopularTvShows(),
        tmdbService.getTopRatedMovies(),
        tmdbService.getTopRatedTvShows(),
        tmdbService.getMoviesByGenre(28),
        tmdbService.getMoviesByGenre(35),
      ]);

      setTrending(trendingRes);
      setPopularMovies(popMoviesRes);
      setPopularTv(popTvRes);
      setTopRatedMovies(topMoviesRes);
      setTopRatedTv(topTvRes);
      setActionMovies(actionRes);
      setComedyMovies(comedyRes);

      // Select random item for hero banner
      if (trendingRes.length > 0) {
        const randomIndex = Math.floor(Math.random() * Math.min(5, trendingRes.length));
        setHeroItem(trendingRes[randomIndex]);
      }
    } catch (err) {
      console.error('Error fetching Netflix homepage data:', err);
      setError('Unable to load media content. Please check your internet connection.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Modal & Trailer triggers
  const handleOpenModal = async (item) => {
    setSelectedItem(item);
    setIsModalOpen(true);
    const mediaType = item.title ? 'movie' : 'tv';
    const key = await tmdbService.getVideos(item.id, mediaType);
    setTrailerKey(key);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedItem(null);
    setTrailerKey(null);
  };

  const handlePlayTrailer = async (item) => {
    handleOpenModal(item);
  };

  const handleToggleMyList = (item) => {
    const itemId = item.id || item._id;
    let updated;
    if (myListIds.includes(itemId)) {
      updated = myListIds.filter((id) => id !== itemId);
    } else {
      updated = [...myListIds, itemId];
    }
    setMyListIds(updated);
    localStorage.setItem('netstream_my_list', JSON.stringify(updated));
  };

  return (
    <div className="min-h-screen bg-[#141414] text-white flex flex-col justify-between">
      <Navbar />

      {loading ? (
        <Loader fullScreen />
      ) : error ? (
        <div className="pt-28 max-w-4xl mx-auto px-4">
          <ErrorMessage message={error} onRetry={fetchData} />
        </div>
      ) : (
        <main className="pb-12">
          {/* Hero Banner */}
          <HeroBanner
            item={heroItem}
            onPlay={handlePlayTrailer}
            onOpenModal={handleOpenModal}
            isInMyList={heroItem && myListIds.includes(heroItem.id)}
            onToggleMyList={handleToggleMyList}
          />

          {/* Movie Rows */}
          <div className="-mt-16 md:-mt-24 relative z-20 flex flex-col gap-2">
            <MovieRow
              title="Trending Now"
              items={trending}
              onOpenModal={handleOpenModal}
              onPlay={handlePlayTrailer}
              myListIds={myListIds}
              onToggleMyList={handleToggleMyList}
            />
            <MovieRow
              title="Popular Movies"
              items={popularMovies}
              onOpenModal={handleOpenModal}
              onPlay={handlePlayTrailer}
              myListIds={myListIds}
              onToggleMyList={handleToggleMyList}
              mediaType="movie"
            />
            <MovieRow
              title="Top Rated Movies"
              items={topRatedMovies}
              onOpenModal={handleOpenModal}
              onPlay={handlePlayTrailer}
              myListIds={myListIds}
              onToggleMyList={handleToggleMyList}
              mediaType="movie"
            />
            <MovieRow
              title="Popular TV Shows"
              items={popularTv}
              onOpenModal={handleOpenModal}
              onPlay={handlePlayTrailer}
              myListIds={myListIds}
              onToggleMyList={handleToggleMyList}
              mediaType="tv"
            />
            <MovieRow
              title="Top Rated TV Shows"
              items={topRatedTv}
              onOpenModal={handleOpenModal}
              onPlay={handlePlayTrailer}
              myListIds={myListIds}
              onToggleMyList={handleToggleMyList}
              mediaType="tv"
            />
            <MovieRow
              title="Action & Adventure Movies"
              items={actionMovies}
              onOpenModal={handleOpenModal}
              onPlay={handlePlayTrailer}
              myListIds={myListIds}
              onToggleMyList={handleToggleMyList}
              mediaType="movie"
            />
            <MovieRow
              title="Comedies"
              items={comedyMovies}
              onOpenModal={handleOpenModal}
              onPlay={handlePlayTrailer}
              myListIds={myListIds}
              onToggleMyList={handleToggleMyList}
              mediaType="movie"
            />
          </div>
        </main>
      )}

      {/* Details Preview Modal */}
      <MovieModal
        item={selectedItem}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        trailerKey={trailerKey}
        onPlay={handlePlayTrailer}
        isInMyList={selectedItem && myListIds.includes(selectedItem.id)}
        onToggleMyList={handleToggleMyList}
      />

      <Footer />
    </div>
  );
};

export default Home;
