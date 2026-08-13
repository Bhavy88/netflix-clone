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
  isTop10 = false,
}) => {
  const rowRef = useRef(null);

  const handleScroll = (direction) => {
    if (rowRef.current) {
      const { scrollLeft, clientWidth } = rowRef.current;
      const scrollAmount = clientWidth * 0.8;
      rowRef.current.scrollTo({
        left: direction === 'left' ? scrollLeft - scrollAmount : scrollLeft + scrollAmount,
        behavior: 'smooth',
      });
    }
  };

  if (!items || items.length === 0) return null;

  return (
    <div className="px-4 md:px-8 my-4 relative group/row">
      {/* Row Header */}
      <div className="flex items-center gap-3 mb-3">
        <h2 className="text-lg md:text-xl font-bold text-white tracking-wide hover:text-gray-300 transition-colors cursor-default">
          {title}
        </h2>
        <span className="text-red-500 text-xs font-bold opacity-0 group-hover/row:opacity-100 transition-opacity flex items-center gap-1 cursor-pointer">
          Explore All <ChevronRight className="w-3 h-3" />
        </span>
      </div>

      {/* Row Container */}
      <div className="relative">
        {/* Left Scroll Arrow */}
        <button
          onClick={() => handleScroll('left')}
          className="absolute left-0 top-0 bottom-0 z-30 w-12 bg-gradient-to-r from-black/80 to-transparent text-white opacity-0 group-hover/row:opacity-100 transition-opacity flex items-center justify-center hover:from-black/90"
          aria-label="Scroll Left"
        >
          <div className="bg-black/60 rounded-full p-1.5 backdrop-blur-sm border border-white/10">
            <ChevronLeft className="w-6 h-6" />
          </div>
        </button>

        {/* Horizontal Items Row */}
        <div
          ref={rowRef}
          className={`flex items-${isTop10 ? 'end' : 'center'} gap-2 overflow-x-auto no-scrollbar py-3 scroll-smooth`}
        >
          {items.map((item, index) => {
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
                rank={isTop10 ? index + 1 : null}
              />
            );
          })}
        </div>

        {/* Right Scroll Arrow */}
        <button
          onClick={() => handleScroll('right')}
          className="absolute right-0 top-0 bottom-0 z-30 w-12 bg-gradient-to-l from-black/80 to-transparent text-white opacity-0 group-hover/row:opacity-100 transition-opacity flex items-center justify-center hover:from-black/90"
          aria-label="Scroll Right"
        >
          <div className="bg-black/60 rounded-full p-1.5 backdrop-blur-sm border border-white/10">
            <ChevronRight className="w-6 h-6" />
          </div>
        </button>
      </div>
    </div>
  );
};

export default MovieRow;
