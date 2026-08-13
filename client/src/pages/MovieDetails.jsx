import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import VideoPlayer from '../components/VideoPlayer';
import Footer from '../components/Footer';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';
import tmdbService from '../services/tmdbService';
import { Play, Plus, Check, Star, ArrowLeft } from 'lucide-react';

const MovieDetails = () => {
  const { id } = useParams();
  const [movie, setMovie] = useState(null);
  const [trailerKey, setTrailerKey] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const [myListIds, setMyListIds] = useState(() => {
    const saved = localStorage.getItem('netstream_my_list');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await tmdbService.getMovieDetails(id);
        const video = await tmdbService.getVideos(id, 'movie');
        setMovie(data);
        setTrailerKey(video);
      } catch (err) {
        console.error('Error fetching movie details:', err);
        setError('Failed to load movie details.');
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [id]);

  const handleToggleMyList = () => {
    if (!movie) return;
    const movieId = movie.id || movie._id;
    let updated;
    if (myListIds.includes(movieId)) {
      updated = myListIds.filter((mId) => mId !== movieId);
    } else {
      updated = [...myListIds, movieId];
    }
    setMyListIds(updated);
    localStorage.setItem('netstream_my_list', JSON.stringify(updated));
  };

  if (loading) return <Loader fullScreen />;

  const backdropUrl = movie?.backdrop_path
    ? `https://image.tmdb.org/t/p/original${movie.backdrop_path}`
    : 'https://images.unsplash.com/photo-1574375927938-d5a98e8ffe85?q=80&w=1600&auto=format&fit=crop';

  const isInMyList = movie && myListIds.includes(movie.id);

  return (
    <div className="min-h-screen bg-[#141414] text-white flex flex-col justify-between">
      <Navbar />

      <main className="pt-20">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <Link to="/home" className="inline-flex items-center gap-2 text-gray-400 hover:text-white mb-6">
            <ArrowLeft className="w-5 h-5" /> Back to Browse
          </Link>
        </div>

        {error ? (
          <div className="max-w-4xl mx-auto px-4">
            <ErrorMessage message={error} />
          </div>
        ) : (
          <div className="max-w-6xl mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Left/Top Media Preview */}
            <div className="md:col-span-2 flex flex-col gap-4">
              <div className="relative aspect-video w-full rounded-lg overflow-hidden bg-black shadow-2xl">
                {isPlaying && trailerKey ? (
                  <VideoPlayer videoKey={trailerKey} title={movie?.title} />
                ) : (
                  <div className="relative w-full h-full">
                    <img src={backdropUrl} alt={movie?.title} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                      <button
                        onClick={() => setIsPlaying(true)}
                        className="p-4 rounded-full bg-red-600 hover:bg-red-700 text-white transition shadow-2xl transform hover:scale-110"
                      >
                        <Play className="w-8 h-8 fill-white ml-1" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Right Information Details */}
            <div className="flex flex-col gap-4">
              <h1 className="text-3xl md:text-4xl font-extrabold">{movie?.title}</h1>

              <div className="flex items-center gap-4 text-sm font-semibold text-gray-300">
                {movie?.vote_average && (
                  <div className="flex items-center gap-1 text-green-400 font-bold">
                    <Star className="w-4 h-4 fill-green-400 stroke-none" />
                    <span>{movie.vote_average.toFixed(1)} / 10</span>
                  </div>
                )}
                {movie?.release_date && <span>{new Date(movie.release_date).getFullYear()}</span>}
                {movie?.runtime && <span>{movie.runtime} min</span>}
              </div>

              <p className="text-gray-300 leading-relaxed text-sm md:text-base">{movie?.overview}</p>

              <div className="flex items-center gap-4 mt-2">
                <button
                  onClick={() => setIsPlaying(true)}
                  className="flex-1 flex items-center justify-center gap-2 bg-white text-black py-3 rounded-md font-bold hover:bg-gray-200 transition"
                >
                  <Play className="w-5 h-5 fill-black" /> Watch Trailer
                </button>
                <button
                  onClick={handleToggleMyList}
                  className="p-3 rounded-md bg-zinc-800 border border-zinc-700 hover:bg-zinc-700 transition"
                  title={isInMyList ? 'Remove from My List' : 'Add to My List'}
                >
                  {isInMyList ? <Check className="w-5 h-5 text-green-400" /> : <Plus className="w-5 h-5" />}
                </button>
              </div>

              {movie?.genres && (
                <div className="mt-4">
                  <h3 className="text-sm font-semibold text-gray-400 mb-2">Genres</h3>
                  <div className="flex flex-wrap gap-2">
                    {movie.genres.map((g) => (
                      <span key={g.id} className="bg-zinc-800 text-xs px-3 py-1 rounded-full border border-zinc-700">
                        {g.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default MovieDetails;
