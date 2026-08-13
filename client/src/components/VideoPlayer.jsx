import React, { useState } from 'react';
import { Film, Loader2 } from 'lucide-react';

const VideoPlayer = ({ videoKey, title = 'Trailer', autoplay = true }) => {
  const [isLoading, setIsLoading] = useState(true);

  if (!videoKey) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-950 text-gray-500 gap-3">
        <Film className="w-12 h-12 text-gray-600" />
        <p className="text-sm font-medium">Trailer not available</p>
      </div>
    );
  }

  const embedUrl = `https://www.youtube.com/embed/${videoKey}?autoplay=${autoplay ? 1 : 0}&mute=0&rel=0&iv_load_policy=3&color=white&playsinline=1`;

  return (
    <div className="relative w-full h-full bg-black">
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-zinc-950 z-10">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="w-10 h-10 text-red-500 animate-spin" />
            <p className="text-gray-400 text-sm">Loading trailer...</p>
          </div>
        </div>
      )}

      <iframe
        src={embedUrl}
        title={`${title} - Official Trailer`}
        className="w-full h-full border-0"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
        onLoad={() => setIsLoading(false)}
      />
    </div>
  );
};

export default VideoPlayer;
