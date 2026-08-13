import React, { useState, useEffect } from 'react';
import { Play, Info, Plus, Check, VolumeX, Volume2 } from 'lucide-react';
import { getBackdropUrl } from '../services/omdbService';

const HeroBanner = ({ item, trailerKey, onPlay, onOpenModal, isInMyList, onToggleMyList }) => {
  const [isMuted, setIsMuted] = useState(true);
  const [videoLoaded, setVideoLoaded] = useState(false);
  const [showVideo, setShowVideo] = useState(false);

  // Delay showing video to let banner appear first (like real Netflix)
  useEffect(() => {
    setVideoLoaded(false);
    setShowVideo(false);
    if (trailerKey) {
      const timer = setTimeout(() => setShowVideo(true), 1200);
      return () => clearTimeout(timer);
    }
  }, [trailerKey, item?.id]);

  if (!item) return null;

  const backdropUrl = getBackdropUrl(item);

  const title = item.title || item.name || 'Featured Movie';
  const overview = item.overview || 'Stream your favorite movies and TV shows anytime, anywhere.';
  const releaseDate = item.release_date || item.first_air_date || '';
  const year = releaseDate ? new Date(releaseDate).getFullYear() : '';
  const voteAverage = item.vote_average ? item.vote_average.toFixed(1) : '8.5';
  const matchPct = Math.round(parseFloat(voteAverage) * 10);

  const embedUrl = trailerKey
    ? `https://www.youtube.com/embed/${trailerKey}?autoplay=1&mute=${isMuted ? 1 : 0}&loop=1&playlist=${trailerKey}&controls=0&showinfo=0&rel=0&modestbranding=1&iv_load_policy=3&disablekb=1&fs=0&cc_load_policy=0&playsinline=1&enablejsapi=1`
    : null;

  return (
    <div className="relative h-[85vh] min-h-[560px] w-full text-white flex items-end pb-24">
      {/* Background: Video or Image */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Static Backdrop (always shown, video fades over it) */}
        <div
          className="absolute inset-0 bg-cover bg-center transition-opacity duration-1000"
          style={{
            backgroundImage: `url("${backdropUrl}")`,
            opacity: showVideo && videoLoaded ? 0 : 1,
          }}
        />

        {/* YouTube iframe — muted autoplay background */}
        {showVideo && embedUrl && (
          <div
            className="absolute inset-0 transition-opacity duration-1000"
            style={{ opacity: videoLoaded ? 1 : 0 }}
          >
            {/* 16:9 iframe scaled to cover the banner */}
            <div className="absolute inset-0" style={{ pointerEvents: 'none' }}>
              <div
                style={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  width: '177.78vh',
                  height: '56.25vw',
                  minWidth: '100%',
                  minHeight: '100%',
                }}
              >
                <iframe
                  key={`${trailerKey}-${isMuted}`}
                  src={embedUrl}
                  title="Hero Trailer"
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  onLoad={() => setVideoLoaded(true)}
                />
              </div>
            </div>
          </div>
        )}

        {/* Gradient Overlays */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/30 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#141414] via-transparent to-black/20" />
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#141414] to-transparent" />
      </div>

      {/* Hero Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 md:px-8 w-full flex flex-col gap-5">
        {/* Meta badges */}
        <div className="flex items-center gap-3 text-sm font-semibold">
          <span className="bg-red-600 px-2.5 py-0.5 rounded text-xs tracking-wider uppercase font-bold shadow">
            Featured
          </span>
          {voteAverage && (
            <span className="text-green-400 font-bold text-base">{matchPct}% Match</span>
          )}
          {year && <span className="text-gray-300 font-medium">{year}</span>}
        </div>

        {/* Title */}
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight drop-shadow-lg leading-none max-w-2xl">
          {title}
        </h1>

        {/* Overview — hidden when video playing for clean look */}
        <p
          className={`text-gray-200 text-sm md:text-base line-clamp-3 max-w-lg drop-shadow transition-opacity duration-700 ${
            showVideo && videoLoaded ? 'opacity-0 md:opacity-100' : 'opacity-100'
          }`}
        >
          {overview}
        </p>

        {/* Action Buttons */}
        <div className="flex items-center gap-4 flex-wrap">
          <button
            onClick={() => onPlay && onPlay(item)}
            className="flex items-center gap-2 bg-white text-black px-8 py-3 rounded font-bold text-base hover:bg-gray-200 active:scale-95 transition-all shadow-xl"
          >
            <Play className="w-5 h-5 fill-black" /> Play
          </button>
          <button
            onClick={() => onOpenModal && onOpenModal(item)}
            className="flex items-center gap-2 bg-gray-500/60 text-white px-7 py-3 rounded font-bold text-base hover:bg-gray-500/80 active:scale-95 transition-all backdrop-blur shadow-xl"
          >
            <Info className="w-5 h-5" /> More Info
          </button>
          {onToggleMyList && (
            <button
              onClick={() => onToggleMyList(item)}
              className="p-3 rounded-full border-2 border-gray-400 bg-black/40 hover:border-white hover:bg-black/60 active:scale-95 transition-all"
              title={isInMyList ? 'Remove from My List' : 'Add to My List'}
            >
              {isInMyList ? (
                <Check className="w-5 h-5 text-green-400" />
              ) : (
                <Plus className="w-5 h-5 text-white" />
              )}
            </button>
          )}
        </div>
      </div>

      {/* Volume Control — only show when video is playing */}
      {showVideo && videoLoaded && trailerKey && (
        <button
          onClick={() => {
            setIsMuted((m) => !m);
            setVideoLoaded(false); // force iframe reload with new mute state
            setTimeout(() => setVideoLoaded(true), 100);
          }}
          className="absolute bottom-28 right-6 md:right-12 z-20 p-3 rounded-full border-2 border-gray-400 bg-black/50 hover:border-white hover:bg-black/70 transition-all"
          title={isMuted ? 'Unmute' : 'Mute'}
        >
          {isMuted ? <VolumeX className="w-5 h-5 text-white" /> : <Volume2 className="w-5 h-5 text-white" />}
        </button>
      )}

      {/* Age Rating Badge */}
      <div className="absolute bottom-28 right-6 md:right-24 z-20 border-l-4 border-gray-400 bg-black/60 pl-3 pr-4 py-1 flex items-center gap-2 text-sm text-white font-semibold select-none hidden md:flex">
        <span>18+</span>
      </div>
    </div>
  );
};

export default HeroBanner;
