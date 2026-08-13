import React from 'react';
import { Play, Info, Plus, Check } from 'lucide-react';

const HeroBanner = ({ item, onPlay, onOpenModal, isInMyList, onToggleMyList }) => {
  if (!item) return null;

  const backdropUrl = item.backdrop_path
    ? `https://image.tmdb.org/t/p/original${item.backdrop_path}`
    : 'https://images.unsplash.com/photo-1574375927938-d5a98e8ffe85?q=80&w=1600&auto=format&fit=crop';

  const title = item.title || item.name || 'Featured Movie';
  const overview = item.overview || 'Stream your favorite movies and TV shows anytime, anywhere.';
  const releaseDate = item.release_date || item.first_air_date || '';
  const year = releaseDate ? new Date(releaseDate).getFullYear() : '';
  const voteAverage = item.vote_average ? item.vote_average.toFixed(1) : '8.5';

  return (
    <div className="relative h-[80vh] min-h-[500px] w-full text-white flex items-center">
      {/* Background Backdrop Image */}
      <div
        className="absolute inset-0 bg-cover bg-center transition-all duration-500"
        style={{ backgroundImage: `url("${backdropUrl}")` }}
      >
        {/* Dark Vignette Gradients */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/40 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#141414] via-transparent to-black/30" />
      </div>

      {/* Hero Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 md:px-8 max-w-2xl flex flex-col gap-4 pt-16">
        {/* Meta badges */}
        <div className="flex items-center gap-3 text-sm font-semibold">
          <span className="bg-red-600 px-2 py-0.5 rounded text-xs tracking-wider uppercase font-bold">
            Featured
          </span>
          {voteAverage && (
            <span className="text-green-400 font-bold">{voteAverage * 10}% Match</span>
          )}
          {year && <span className="text-gray-300">{year}</span>}
        </div>

        {/* Title */}
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight drop-shadow-md">
          {title}
        </h1>

        {/* Overview */}
        <p className="text-gray-200 text-sm md:text-base line-clamp-3 md:line-clamp-4 drop-shadow">
          {overview}
        </p>

        {/* Action Buttons */}
        <div className="flex items-center gap-4 mt-2">
          <button
            onClick={() => onPlay && onPlay(item)}
            className="flex items-center gap-2 bg-white text-black px-6 py-2.5 rounded font-bold hover:bg-gray-200 transition shadow-lg"
          >
            <Play className="w-5 h-5 fill-black" /> Play
          </button>
          <button
            onClick={() => onOpenModal && onOpenModal(item)}
            className="flex items-center gap-2 bg-gray-600/70 text-white px-6 py-2.5 rounded font-bold hover:bg-gray-600 transition backdrop-blur shadow-lg"
          >
            <Info className="w-5 h-5" /> More Info
          </button>
          {onToggleMyList && (
            <button
              onClick={() => onToggleMyList(item)}
              className="p-2.5 rounded-full border border-gray-400 bg-black/40 hover:border-white transition"
              title={isInMyList ? "Remove from My List" : "Add to My List"}
            >
              {isInMyList ? <Check className="w-5 h-5 text-green-400" /> : <Plus className="w-5 h-5 text-white" />}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default HeroBanner;
