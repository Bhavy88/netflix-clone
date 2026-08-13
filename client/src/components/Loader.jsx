import React from 'react';

const Loader = ({ fullScreen = false }) => {
  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 bg-[#141414] flex flex-col items-center justify-center gap-4">
        <div className="w-12 h-12 border-4 border-red-600 border-t-transparent rounded-full animate-spin" />
        <span className="text-red-600 font-bold tracking-widest text-lg">NETFLIX</span>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center p-8 w-full">
      <div className="w-8 h-8 border-3 border-red-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );
};

export default Loader;
