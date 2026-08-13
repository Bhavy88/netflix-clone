import React, { useState, useEffect } from 'react';
import { X, Play, Plus, Check, Star, Award, Film, User } from 'lucide-react';
import VideoPlayer from './VideoPlayer';
import omdbService from '../services/omdbService';

const MovieModal = ({
  item,
  isOpen,
  onClose,
  trailerKey,
  onPlay,
  isInMyList,
  onToggleMyList,
}) => {
  const [omdbDetails, setOmdbDetails] = useState(null);

  useEffect(() => {
    if (isOpen && item) {
      const fetchOmdb = async () => {
        const title = item.title || item.name;
        const year = (item.release_date || item.first_air_date || '').slice(0, 4);
        const data = await omdbService.getDetailsByTitle(title, year);
        setOmdbDetails(data);
      };
      fetchOmdb();
    } else {
      setOmdbDetails(null);
    }
  }, [isOpen, item]);

  if (!isOpen || !item) return null;

  const backdropUrl = item.backdrop_path
    ? `https://image.tmdb.org/t/p/original${item.backdrop_path}`
    : item.poster_path
    ? `https://image.tmdb.org/t/p/original${item.poster_path}`
    : 'https://images.unsplash.com/photo-1574375927938-d5a98e8ffe85?q=80&w=1600&auto=format&fit=crop';

  const title = item.title || item.name || 'Untitled';
  const overview = omdbDetails?.Plot && omdbDetails.Plot !== 'N/A'
    ? omdbDetails.Plot
    : item.overview || 'No overview available for this title.';

  const releaseDate = item.release_date || item.first_air_date || omdbDetails?.Year || '';
  const year = releaseDate ? new Date(releaseDate).getFullYear() || omdbDetails?.Year : '';
  const voteAverage = item.vote_average ? item.vote_average.toFixed(1) : omdbDetails?.imdbRating;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
      {/* Modal Container */}
      <div className="relative w-full max-w-3xl bg-zinc-900 rounded-lg overflow-hidden border border-zinc-800 shadow-2xl my-8 animate-in fade-in zoom-in-95 duration-200">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 p-2 rounded-full bg-black/70 hover:bg-black text-white transition border border-zinc-700"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Video Player or Backdrop Header */}
        <div className="relative aspect-video w-full bg-black">
          {trailerKey ? (
            <VideoPlayer videoKey={trailerKey} title={title} />
          ) : (
            <div className="relative w-full h-full">
              <img
                src={backdropUrl}
                alt={title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-zinc-900 via-zinc-900/30 to-transparent" />
            </div>
          )}
        </div>

        {/* Modal Details Section */}
        <div className="p-6 md:p-8 flex flex-col gap-4">
          {/* Action Bar */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => onPlay && onPlay(item)}
              className="flex items-center gap-2 bg-white text-black px-6 py-2.5 rounded font-bold hover:bg-gray-200 transition shadow"
            >
              <Play className="w-5 h-5 fill-black" /> Play
            </button>
            {onToggleMyList && (
              <button
                onClick={() => onToggleMyList(item)}
                className="flex items-center gap-2 bg-zinc-800 border border-zinc-700 text-white px-5 py-2.5 rounded font-semibold hover:bg-zinc-700 transition"
              >
                {isInMyList ? (
                  <>
                    <Check className="w-5 h-5 text-green-400" /> Saved to My List
                  </>
                ) : (
                  <>
                    <Plus className="w-5 h-5" /> Add to My List
                  </>
                )}
              </button>
            )}
          </div>

          {/* Title & Metadata */}
          <h2 className="text-3xl font-extrabold text-white mt-2">{title}</h2>

          <div className="flex flex-wrap items-center gap-4 text-sm font-semibold text-gray-300">
            {voteAverage && (
              <div className="flex items-center gap-1 text-green-400 font-bold">
                <Star className="w-4 h-4 fill-green-400 stroke-none" />
                <span>{voteAverage} / 10</span>
              </div>
            )}
            {omdbDetails?.imdbRating && omdbDetails.imdbRating !== 'N/A' && (
              <span className="bg-yellow-500/20 text-yellow-400 border border-yellow-600/40 px-2 py-0.5 rounded text-xs font-bold">
                IMDb: {omdbDetails.imdbRating}
              </span>
            )}
            {year && <span>{year}</span>}
            {omdbDetails?.Rated && omdbDetails.Rated !== 'N/A' && (
              <span className="border border-zinc-700 px-2 py-0.5 rounded text-xs uppercase">
                {omdbDetails.Rated}
              </span>
            )}
            <span className="border border-zinc-700 px-2 py-0.5 rounded text-xs uppercase">
              HD
            </span>
          </div>

          {/* Overview */}
          <p className="text-gray-300 text-base leading-relaxed">{overview}</p>

          {/* Extra OMDB Details (Director, Actors, Awards) */}
          {omdbDetails && (
            <div className="mt-2 pt-4 border-t border-zinc-800 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-gray-400">
              {omdbDetails.Director && omdbDetails.Director !== 'N/A' && (
                <div className="flex items-center gap-2">
                  <Film className="w-4 h-4 text-red-500 shrink-0" />
                  <span><strong>Director:</strong> {omdbDetails.Director}</span>
                </div>
              )}
              {omdbDetails.Actors && omdbDetails.Actors !== 'N/A' && (
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-red-500 shrink-0" />
                  <span><strong>Cast:</strong> {omdbDetails.Actors}</span>
                </div>
              )}
              {omdbDetails.Awards && omdbDetails.Awards !== 'N/A' && (
                <div className="flex items-center gap-2 sm:col-span-2">
                  <Award className="w-4 h-4 text-yellow-500 shrink-0" />
                  <span><strong>Awards:</strong> {omdbDetails.Awards}</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MovieModal;
