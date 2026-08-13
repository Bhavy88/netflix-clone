import React, { useState, useEffect, useRef } from 'react';
import { X, Play, Plus, Check, Star, Award, ThumbsUp, Clock } from 'lucide-react';
import VideoPlayer from './VideoPlayer';
import omdbService, { getBackdropUrl, getPosterUrl } from '../services/omdbService';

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
  const modalRef = useRef(null);

  useEffect(() => {
    if (isOpen && item) {
      const fetchOmdb = async () => {
        const title = item.title || item.name;
        const year = (item.release_date || item.first_air_date || '').slice(0, 4);
        const data = item.imdbID
          ? await omdbService.getDetailsById(item.imdbID)
          : await omdbService.getDetailsByTitle(title, year);
        setOmdbDetails(data);
      };
      fetchOmdb();
    } else {
      setOmdbDetails(null);
    }
  }, [isOpen, item]);

  // Close on Escape key
  useEffect(() => {
    const handleKey = (e) => { if (e.key === 'Escape') onClose(); };
    if (isOpen) document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  // Prevent body scroll when modal is open
  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  if (!isOpen || !item) return null;

  const backdropUrl = getBackdropUrl(item);
  const posterUrl = getPosterUrl(item, { fallback: null });

  const title = item.title || item.name || 'Untitled';
  const overview =
    omdbDetails?.Plot && omdbDetails.Plot !== 'N/A'
      ? omdbDetails.Plot
      : item.overview || 'No overview available for this title.';

  const releaseDate = item.release_date || item.first_air_date || omdbDetails?.Year || '';
  const year = releaseDate ? (new Date(releaseDate).getFullYear() || omdbDetails?.Year) : '';
  const voteAverage = item.vote_average ? item.vote_average.toFixed(1) : omdbDetails?.imdbRating;
  const matchPct = voteAverage ? Math.round(parseFloat(voteAverage) * 10) : null;

  // Runtime from OMDB or generic
  const runtime = omdbDetails?.Runtime && omdbDetails.Runtime !== 'N/A' ? omdbDetails.Runtime : null;
  const genres = omdbDetails?.Genre && omdbDetails.Genre !== 'N/A' ? omdbDetails.Genre.split(',') : [];

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/85 backdrop-blur-sm overflow-y-auto py-8 px-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      {/* Modal Container */}
      <div
        ref={modalRef}
        className="relative w-full max-w-3xl bg-zinc-900 rounded-xl overflow-hidden shadow-2xl border border-zinc-800/50 animate-modal-in"
        style={{
          animation: 'modalIn 0.25s ease-out forwards',
        }}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-30 p-2 rounded-full bg-zinc-900/90 hover:bg-zinc-800 text-white transition-all border border-zinc-700 hover:border-zinc-500 backdrop-blur-sm"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Video / Backdrop Header */}
        <div className="relative w-full bg-black" style={{ aspectRatio: '16/9' }}>
          {trailerKey ? (
            <VideoPlayer videoKey={trailerKey} title={title} />
          ) : (
            <div className="relative w-full h-full">
              <img src={backdropUrl} alt={title} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-zinc-900 via-zinc-900/20 to-transparent" />

              {/* Play Overlay Button */}
              <button
                onClick={() => onPlay && onPlay(item)}
                className="absolute inset-0 flex items-center justify-center group"
              >
                <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center border-2 border-white/60 group-hover:bg-white/30 transition-all">
                  <Play className="w-8 h-8 fill-white text-white ml-1" />
                </div>
              </button>
            </div>
          )}

          {/* Gradient into detail section */}
          <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-zinc-900 to-transparent pointer-events-none" />
        </div>

        {/* Modal Details Section */}
        <div className="p-6 md:p-7">
          <div className="flex gap-5">
            {/* Left: Poster (optional, only if available) */}
            {posterUrl && (
              <div className="hidden sm:block flex-shrink-0">
                <img
                  src={posterUrl}
                  alt={title}
                  className="w-24 rounded-lg shadow-xl border border-zinc-800 -mt-16 relative z-10"
                />
              </div>
            )}

            {/* Right: Title + Actions */}
            <div className="flex-1 flex flex-col gap-3">
              {/* Title */}
              <h2 className="text-2xl md:text-3xl font-extrabold text-white leading-tight">{title}</h2>

              {/* Meta Row */}
              <div className="flex flex-wrap items-center gap-2 text-sm">
                {matchPct && (
                  <span className="text-green-400 font-bold text-base">{matchPct}% Match</span>
                )}
                {year && <span className="text-gray-400">{year}</span>}
                {runtime && (
                  <span className="text-gray-400 flex items-center gap-1">
                    <Clock className="w-3 h-3" />{runtime}
                  </span>
                )}
                {omdbDetails?.imdbRating && omdbDetails.imdbRating !== 'N/A' && (
                  <span className="bg-yellow-500/15 text-yellow-400 border border-yellow-600/30 px-2 py-0.5 rounded-full text-xs font-bold flex items-center gap-1">
                    <Star className="w-3 h-3 fill-yellow-400 stroke-none" />
                    IMDb {omdbDetails.imdbRating}
                  </span>
                )}
                {omdbDetails?.Rated && omdbDetails.Rated !== 'N/A' && (
                  <span className="border border-zinc-600 px-2 py-0.5 rounded text-xs text-gray-300 uppercase">
                    {omdbDetails.Rated}
                  </span>
                )}
                <span className="border border-zinc-600 px-2 py-0.5 rounded text-xs text-gray-300 uppercase">HD</span>
              </div>

              {/* Genre Tags */}
              {genres.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {genres.slice(0, 4).map((g) => (
                    <span
                      key={g.trim()}
                      className="text-[11px] bg-zinc-800 border border-zinc-700 text-gray-300 px-2.5 py-0.5 rounded-full"
                    >
                      {g.trim()}
                    </span>
                  ))}
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center gap-3 flex-wrap pt-1">
                <button
                  onClick={() => onPlay && onPlay(item)}
                  className="flex items-center gap-2 bg-white text-black px-6 py-2.5 rounded-lg font-bold hover:bg-gray-200 active:scale-95 transition-all shadow"
                >
                  <Play className="w-4 h-4 fill-black" /> Play Trailer
                </button>
                {onToggleMyList && (
                  <button
                    onClick={() => onToggleMyList(item)}
                    className="flex items-center gap-2 bg-zinc-800 border border-zinc-600 text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-zinc-700 active:scale-95 transition-all"
                  >
                    {isInMyList ? (
                      <>
                        <Check className="w-4 h-4 text-green-400" /> Saved
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4" /> My List
                      </>
                    )}
                  </button>
                )}
                <button className="p-2.5 rounded-full bg-zinc-800 border border-zinc-600 text-white hover:bg-zinc-700 transition-all" title="Like">
                  <ThumbsUp className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Divider */}
          <div className="border-t border-zinc-800 my-5" />

          {/* Overview / Details Grid */}
          <div className="flex flex-col md:flex-row gap-6">
            {/* Left: Overview */}
            <div className="flex-1">
              <p className="text-gray-300 text-sm leading-relaxed">{overview}</p>
            </div>

            {/* Right: Cast/Director details */}
            {omdbDetails && (
              <div className="md:w-56 flex flex-col gap-2 text-xs text-gray-400 shrink-0">
                {omdbDetails.Director && omdbDetails.Director !== 'N/A' && (
                  <p>
                    <span className="text-gray-500">Director: </span>
                    <span className="text-gray-300">{omdbDetails.Director}</span>
                  </p>
                )}
                {omdbDetails.Actors && omdbDetails.Actors !== 'N/A' && (
                  <p>
                    <span className="text-gray-500">Cast: </span>
                    <span className="text-gray-300">{omdbDetails.Actors}</span>
                  </p>
                )}
                {omdbDetails.Writer && omdbDetails.Writer !== 'N/A' && (
                  <p>
                    <span className="text-gray-500">Writer: </span>
                    <span className="text-gray-300">{omdbDetails.Writer.split(',').slice(0,2).join(', ')}</span>
                  </p>
                )}
                {omdbDetails.Country && omdbDetails.Country !== 'N/A' && (
                  <p>
                    <span className="text-gray-500">Country: </span>
                    <span className="text-gray-300">{omdbDetails.Country}</span>
                  </p>
                )}
                {omdbDetails.Awards && omdbDetails.Awards !== 'N/A' && (
                  <p className="pt-2 border-t border-zinc-800">
                    <span className="text-yellow-500 font-medium inline-flex items-start gap-1.5">
                      <Award className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                      {omdbDetails.Awards}
                    </span>
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes modalIn {
          from { opacity: 0; transform: scale(0.93) translateY(20px); }
          to   { opacity: 1; transform: scale(1) translateY(0); }
        }
      `}</style>
    </div>
  );
};

export default MovieModal;
