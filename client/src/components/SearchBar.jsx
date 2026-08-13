import React from 'react';
import { Search, X } from 'lucide-react';

const SearchBar = ({ value, onChange, onSubmit, onClear }) => {
  return (
    <form onSubmit={onSubmit} className="relative w-full max-w-2xl mx-auto my-6">
      <div className="relative flex items-center">
        <Search className="absolute left-4 w-5 h-5 text-gray-400" />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Search for movies, TV shows, actors..."
          className="w-full bg-zinc-900 border border-zinc-700 text-white text-base py-3 pl-12 pr-10 rounded-full focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600 transition shadow-lg"
        />
        {value && (
          <button
            type="button"
            onClick={onClear}
            className="absolute right-4 text-gray-400 hover:text-white focus:outline-none"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>
    </form>
  );
};

export default SearchBar;
