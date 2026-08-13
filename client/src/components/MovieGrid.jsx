import React from 'react';
import MovieCard from './MovieCard';

const MovieGrid = ({
  items = [],
  onOpenModal,
  onPlay,
  myListIds = [],
  onToggleMyList,
}) => {
  if (!items || items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-gray-400">
        <p className="text-lg">No movies or TV shows found.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 py-4">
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
          />
        );
      })}
    </div>
  );
};

export default MovieGrid;
