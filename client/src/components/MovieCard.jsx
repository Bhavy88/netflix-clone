import React from 'react';
import { Play, Info, Plus, Check } from 'lucide-react';

const MovieCard = ({ item, onOpenModal, onPlay, isInMyList, onToggleMyList, mediaType = 'movie' }) => {
  if (!item) return null;

  const posterPath = item.poster_path
    ? `https://image.tmdb.org/t/p/w500${item.poster_path}`
    : item.backdrop_path
    ? `https://image.tmdb.org/t/p/w500${item.backdrop_path}`
    : 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=500&auto=format&fit=crop';

  const title = item.title || item.name || 'Untitled';
  const voteAverage = item.vote_average ? item.vote_average.toFixed(1) : null;
  const isMovie = item.media_type === 'movie' || mediaType === 'movie';

  return (
    <div className="group relative min-w-[160px] sm:min-w-[200px] md:min-w-[220px] rounded-md overflow-hidden cursor-pointer transition-transform duration-300 transform hover:scale-105 hover:z-20 bg-zinc-900 shadow-md">
      {/* Poster Image */}
      <img
        src={posterPath}
        alt={title}
        className="w-full h-[240px] sm:h-[300px] object-cover rounded-md"
        loading="lazy"
      />

      {/* Hover Card Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 p-3 flex flex-col justify-end gap-2">
        <h4 className="font-bold text-white text-sm sm:text-base line-clamp-1">{title}</h4>

        <div className="flex items-center gap-2 text-xs font-semibold">
          {voteAverage && (
            <span className="text-green-400 font-bold">{voteAverage} Rating</span>
          )}
          <span className="border border-gray-600 px-1 rounded text-[10px] uppercase text-gray-300">
            {isMovie ? 'Movie' : 'TV'}
          </span>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 pt-1">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onPlay && onPlay(item);
            }}
            className="p-2 rounded-full bg-white text-black hover:bg-gray-200 transition shadow"
            title="Play Trailer"
          >
            <Play className="w-4 h-4 fill-black" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onOpenModal && onOpenModal(item);
            }}
            className="p-2 rounded-full bg-zinc-800 text-white hover:bg-zinc-700 transition border border-zinc-700"
            title="More Info"
          >
            <Info className="w-4 h-4" />
          </button>
          {onToggleMyList && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onToggleMyList(item);
              }}
              className="p-2 rounded-full bg-zinc-800 text-white hover:bg-zinc-700 transition border border-zinc-700 ml-auto"
              title={isInMyList ? "Remove from My List" : "Add to My List"}
            >
              {isInMyList ? <Check className="w-4 h-4 text-green-400" /> : <Plus className="w-4 h-4" />}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default MovieCard;
