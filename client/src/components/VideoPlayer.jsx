import React from 'react';

const VideoPlayer = ({ videoKey, title = "Trailer" }) => {
  if (!videoKey) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-zinc-900 text-gray-400">
        Trailer not available
      </div>
    );
  }

  return (
    <div className="relative w-full h-full aspect-video bg-black rounded overflow-hidden">
      <iframe
        src={`https://www.youtube.com/embed/${videoKey}?autoplay=1&mute=0&rel=0&modestbranding=1`}
        title={title}
        className="w-full h-full border-0"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    </div>
  );
};

export default VideoPlayer;
