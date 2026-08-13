import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import HeroBanner from '../components/HeroBanner';
import MovieRow from '../components/MovieRow';
import MovieModal from '../components/MovieModal';
import Footer from '../components/Footer';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';
import omdbService, { CURATED_MOVIES, getTrailerKeyForItem } from '../services/omdbService';

const Home = () => {
  const [heroItem, setHeroItem] = useState(null);
  const [heroTrailerKey, setHeroTrailerKey] = useState(null);
  const [trending, setTrending] = useState([]);
  const [popularMovies, setPopularMovies] = useState([]);
  const [topRated, setTopRated] = useState([]);
  const [actionMovies, setActionMovies] = useState([]);
  const [sciFiMovies, setSciFiMovies] = useState([]);
  const [horrorMovies, setHorrorMovies] = useState([]);
  const [comedyMovies, setComedyMovies] = useState([]);
  const [tvShows, setTvShows] = useState([]);
  const [topRatedTv, setTopRatedTv] = useState([]);
  const [crimeMovies, setCrimeMovies] = useState([]);
  const [documentaries, setDocumentaries] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Modal State
  const [selectedItem, setSelectedItem] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalTrailerKey, setModalTrailerKey] = useState(null);

  // Local Watchlist State for UI feedback
  const [myListIds, setMyListIds] = useState(() => {
    const saved = localStorage.getItem('netstream_my_list');
    return saved ? JSON.parse(saved) : [];
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      const collections = await omdbService.fetchCuratedCollections(CURATED_MOVIES);
      const trendingRes = collections.trending || [];
      const popularRes = collections.popularMovies || [];
      const topRatedRes = collections.topRated || [];
      const actionRes = collections.action || [];
      const sciFiRes = collections.sciFi || [];
      const horrorRes = collections.horror || [];
      const comedyRes = collections.comedy || [];
      const tvRes = collections.tvShows || [];
      const topTvRes = collections.topRatedTv || [];
      const crimeRes = collections.crime || [];
      const docsRes = collections.documentaries || [];

      setTrending(trendingRes);
      setPopularMovies(popularRes);
      setTopRated(topRatedRes);
      setActionMovies(actionRes);
      setSciFiMovies(sciFiRes);
      setHorrorMovies(horrorRes);
      setComedyMovies(comedyRes);
      setTvShows(tvRes);
      setTopRatedTv(topTvRes);
      setCrimeMovies(crimeRes);
      setDocumentaries(docsRes);

      // Select hero from trending
      if (trendingRes.length > 0) {
        const randomIndex = Math.floor(Math.random() * Math.min(5, trendingRes.length));
        const selected = trendingRes[randomIndex];
        setHeroItem(selected);

        const key = await getTrailerKeyForItem(selected);
        setHeroTrailerKey(key);
      }
    } catch (err) {
      console.error('Error fetching movie data:', err);
      setError('Unable to load media content. Please check your internet connection and try again.');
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

    setModalTrailerKey(null);

    // If we don't have details cached, fetch from OMDB
    if (item._source === 'omdb' && !item.overview) {
      const details = await omdbService.getDetailsById(item.imdbID || item.id);
      if (details) {
        const enrichedItem = {
          ...item,
          overview: details.Plot !== 'N/A' ? details.Plot : '',
          genre: details.Genre,
          director: details.Director,
          actors: details.Actors,
          awards: details.Awards,
          rated: details.Rated,
          runtime: details.Runtime,
          country: details.Country,
          vote_average: details.imdbRating && details.imdbRating !== 'N/A'
            ? parseFloat(details.imdbRating) : item.vote_average,
        };
        setSelectedItem(enrichedItem);
        setModalTrailerKey(await getTrailerKeyForItem(enrichedItem));
        return;
      }
    }

    setModalTrailerKey(await getTrailerKeyForItem(item));
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedItem(null);
    setModalTrailerKey(null);
  };

  const handlePlayTrailer = async (item) => {
    handleOpenModal(item);
  };

  const handleToggleMyList = (item) => {
    const itemId = item.id || item.imdbID;
    let updated;
    if (myListIds.includes(itemId)) {
      updated = myListIds.filter((id) => id !== itemId);
    } else {
      updated = [...myListIds, itemId];
    }
    setMyListIds(updated);
    localStorage.setItem('netstream_my_list', JSON.stringify(updated));
  };

  // Top 10 — take top 10 from trending
  const top10 = trending.slice(0, 10);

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
        <main>
          {/* Hero Banner with auto-playing trailer */}
          <HeroBanner
            item={heroItem}
            trailerKey={heroTrailerKey}
            onPlay={handlePlayTrailer}
            onOpenModal={handleOpenModal}
            isInMyList={heroItem && myListIds.includes(heroItem.id)}
            onToggleMyList={handleToggleMyList}
          />

          {/* Movie Rows */}
          <div className="-mt-10 relative z-20 flex flex-col gap-1 pb-12">

            <MovieRow
              title="🔥 Trending Now"
              items={trending}
              onOpenModal={handleOpenModal}
              onPlay={handlePlayTrailer}
              myListIds={myListIds}
              onToggleMyList={handleToggleMyList}
            />

            <MovieRow
              title="Top 10 Movies This Week"
              items={top10}
              onOpenModal={handleOpenModal}
              onPlay={handlePlayTrailer}
              myListIds={myListIds}
              onToggleMyList={handleToggleMyList}
              mediaType="movie"
              isTop10
            />

            <MovieRow
              title="Popular on Netflix"
              items={popularMovies}
              onOpenModal={handleOpenModal}
              onPlay={handlePlayTrailer}
              myListIds={myListIds}
              onToggleMyList={handleToggleMyList}
              mediaType="movie"
            />

            <MovieRow
              title="Top Rated"
              items={topRated}
              onOpenModal={handleOpenModal}
              onPlay={handlePlayTrailer}
              myListIds={myListIds}
              onToggleMyList={handleToggleMyList}
              mediaType="movie"
            />

            <MovieRow
              title="📺 Popular TV Shows"
              items={tvShows}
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
              title="Action & Adventure"
              items={actionMovies}
              onOpenModal={handleOpenModal}
              onPlay={handlePlayTrailer}
              myListIds={myListIds}
              onToggleMyList={handleToggleMyList}
              mediaType="movie"
            />

            <MovieRow
              title="Sci-Fi & Fantasy"
              items={sciFiMovies}
              onOpenModal={handleOpenModal}
              onPlay={handlePlayTrailer}
              myListIds={myListIds}
              onToggleMyList={handleToggleMyList}
              mediaType="movie"
            />

            <MovieRow
              title="Horror"
              items={horrorMovies}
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

            <MovieRow
              title="Crime & Thriller"
              items={crimeMovies}
              onOpenModal={handleOpenModal}
              onPlay={handlePlayTrailer}
              myListIds={myListIds}
              onToggleMyList={handleToggleMyList}
              mediaType="movie"
            />

            <MovieRow
              title="Documentaries"
              items={documentaries}
              onOpenModal={handleOpenModal}
              onPlay={handlePlayTrailer}
              myListIds={myListIds}
              onToggleMyList={handleToggleMyList}
              mediaType="movie"
            />
          </div>
        </main>
      )}

      {/* Details Preview Modal with Trailer */}
      <MovieModal
        item={selectedItem}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        trailerKey={modalTrailerKey}
        onPlay={handlePlayTrailer}
        isInMyList={selectedItem && myListIds.includes(selectedItem.id)}
        onToggleMyList={handleToggleMyList}
      />

      <Footer />
    </div>
  );
};

export default Home;
