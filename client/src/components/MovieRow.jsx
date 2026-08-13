import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import MovieCard from './MovieCard';

const MovieRow = ({
  title,
  items = [],
  onOpenModal,
  onPlay,
  myListIds = [],
  onToggleMyList,
  mediaType = 'movie',
}) => {
  const rowRef = useRef(null);

  const handleScroll = (direction) => {
    if (rowRef.current) {
      const { scrollLeft, clientWidth } = rowRef.current;
      const scrollAmount = clientWidth * 0.75;
      rowRef.current.scrollTo({
        left: direction === 'left' ? scrollLeft - scrollAmount : scrollLeft + scrollAmount,
        behavior: 'smooth',
      });
    }
  };

  if (!items || items.length === 0) return null;

  return (
    <div className="px-4 md:px-8 my-6 relative group">
      {/* Row Header */}
      <h2 className="text-xl md:text-2xl font-bold text-white mb-3 tracking-wide drop-shadow">
        {title}
      </h2>

      {/* Row Container */}
      <div className="relative">
        {/* Left Scroll Arrow */}
        <button
          onClick={() => handleScroll('left')}
          className="absolute left-0 top-0 bottom-0 z-30 w-10 bg-black/60 hover:bg-black/80 text-white opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-r"
          aria-label="Scroll Left"
        >
          <ChevronLeft className="w-8 h-8" />
        </button>

        {/* Horizontal Items Row */}
        <div
          ref={rowRef}
          className="flex items-center gap-3 overflow-x-auto no-scrollbar py-2 scroll-smooth"
        >
          {items.map((item) => {
            const itemId = item.id || item._id;
            const isInMyList = myListIds.includes(itemId);

            return (
              <MovieCard
                key={itemId}
                item={item}
                onOpenModal={onOpenModal}
                onPlay={onPlay}
                isInMyList={isInMyList}
                onToggleMyList={onToggleMyList}
                mediaType={mediaType}
              />
            );
          })}
        </div>

        {/* Right Scroll Arrow */}
        <button
          onClick={() => handleScroll('right')}
          className="absolute right-0 top-0 bottom-0 z-30 w-10 bg-black/60 hover:bg-black/80 text-white opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-l"
          aria-label="Scroll Right"
        >
          <ChevronRight className="w-8 h-8" />
        </button>
      </div>
    </div>
  );
};

export default MovieRow;
