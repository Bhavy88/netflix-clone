import React, { useState } from 'react';
import { Play, Info, Plus, Check, Star } from 'lucide-react';
import { FALLBACK_POSTER_URL, getPosterUrl } from '../services/omdbService';

const MovieCard = ({ item, onOpenModal, onPlay, isInMyList, onToggleMyList, mediaType = 'movie', rank = null }) => {
  const [imgError, setImgError] = useState(false);

  if (!item) return null;

  const posterPath = imgError ? FALLBACK_POSTER_URL : getPosterUrl(item);

  const title = item.title || item.name || 'Untitled';
  const voteAverage = item.vote_average ? item.vote_average.toFixed(1) : null;
  const isMovie = item.media_type === 'movie' || mediaType === 'movie';
  const matchPct = voteAverage ? Math.round(parseFloat(voteAverage) * 10) : null;

  return (
    <div
      onClick={() => {
        if (onPlay) onPlay(item);
      }}
      onKeyDown={(e) => {
        if (e.target !== e.currentTarget) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (onPlay) onPlay(item);
        }
      }}
      tabIndex={0}
      className={`group relative flex-shrink-0 cursor-pointer transition-all duration-300 ${
        rank ? 'flex items-end' : ''
      }`}
      style={{
        minWidth: rank ? '160px' : '150px',
      }}
    >
      {/* Top 10 Rank Number — huge outlined number like Netflix */}
      {rank && (
        <div
          className="relative flex-shrink-0 select-none"
          style={{
            fontSize: 'clamp(80px, 10vw, 130px)',
            fontWeight: 900,
            lineHeight: 1,
            color: 'transparent',
            WebkitTextStroke: '3px rgba(255,255,255,0.85)',
            textShadow: '0 0 30px rgba(0,0,0,0.8)',
            marginRight: '-18px',
            zIndex: 1,
            userSelect: 'none',
            letterSpacing: '-0.04em',
          }}
        >
          {rank}
        </div>
      )}

      {/* Card */}
      <div
        className={`relative overflow-hidden rounded-md bg-zinc-900 shadow-lg transition-all duration-300 group-hover:scale-110 group-hover:z-30 group-hover:shadow-2xl ${
          rank ? 'flex-shrink-0' : 'w-full'
        }`}
        style={{ width: '150px' }}
      >
        {/* Poster Image */}
        <img
          src={posterPath}
          alt={title}
          onError={() => setImgError(true)}
          className="w-full h-[225px] object-cover block"
          loading="lazy"
        />

        {/* Hover Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/70 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          {/* Bottom Info Panel */}
          <div className="absolute bottom-0 left-0 right-0 p-3 flex flex-col gap-2">
            {/* Action Buttons Row */}
            <div className="flex items-center gap-1.5">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  if (onPlay) onPlay(item);
                }}
                className="p-1.5 rounded-full bg-white text-black hover:bg-gray-200 active:scale-95 transition-all shadow"
                title="Play Trailer"
              >
                <Play className="w-3.5 h-3.5 fill-black" />
              </button>
              {onToggleMyList && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleMyList(item);
                  }}
                  className="p-1.5 rounded-full bg-zinc-800 text-white hover:bg-zinc-700 active:scale-95 transition-all border border-zinc-600"
                  title={isInMyList ? 'Remove from My List' : 'Add to My List'}
                >
                  {isInMyList ? (
                    <Check className="w-3.5 h-3.5 text-green-400" />
                  ) : (
                    <Plus className="w-3.5 h-3.5" />
                  )}
                </button>
              )}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  if (onOpenModal) onOpenModal(item);
                }}
                className="p-1.5 rounded-full bg-zinc-800 text-white hover:bg-zinc-700 active:scale-95 transition-all border border-zinc-600 ml-auto"
                title="More Info"
              >
                <Info className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Title */}
            <h4 className="font-bold text-white text-xs leading-tight line-clamp-1">{title}</h4>

            {/* Meta */}
            <div className="flex items-center gap-1.5 text-[10px] font-semibold">
              {matchPct && (
                <span className="text-green-400 font-bold">{matchPct}% Match</span>
              )}
              <span className="border border-gray-600 px-1 rounded text-[9px] uppercase text-gray-300 ml-auto">
                {isMovie ? 'Movie' : 'TV'}
              </span>
            </div>
          </div>
        </div>

        {/* Match badge — always visible */}
        {voteAverage && (
          <div className="absolute top-2 left-2 bg-black/70 backdrop-blur-sm rounded px-1.5 py-0.5 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <Star className="w-2.5 h-2.5 fill-yellow-400 stroke-none text-yellow-400" />
            <span className="text-[9px] text-yellow-300 font-bold">{voteAverage}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default MovieCard;
