import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import SearchBar from '../components/SearchBar';
import MovieGrid from '../components/MovieGrid';
import MovieModal from '../components/MovieModal';
import Footer from '../components/Footer';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';
import omdbService, { getTrailerKeyForItem } from '../services/omdbService';

const Search = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Modal & Trailer State
  const [selectedItem, setSelectedItem] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [trailerKey, setTrailerKey] = useState(null);

  // Local Watchlist
  const [myListIds, setMyListIds] = useState(() => {
    const saved = localStorage.getItem('netstream_my_list');
    return saved ? JSON.parse(saved) : [];
  });

  const performSearch = async (searchTerm) => {
    if (!searchTerm.trim()) {
      setResults([]);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const data = await omdbService.searchMovies(searchTerm);
      setResults(data.map((item) => omdbService.normalizeSearchItem(item)));
    } catch (err) {
      console.error('Search failed:', err);
      setError('Failed to perform search. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setQuery(initialQuery);
    if (initialQuery) {
      performSearch(initialQuery);
    }
  }, [initialQuery]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) {
      setSearchParams({ q: query.trim() });
      performSearch(query.trim());
    }
  };

  const handleClearSearch = () => {
    setQuery('');
    setSearchParams({});
    setResults([]);
  };

  const handleOpenModal = async (item) => {
    setSelectedItem(item);
    setIsModalOpen(true);
    setTrailerKey(null);

    const details = await omdbService.getDetailsById(item.imdbID || item.id);
    const enrichedItem = details
      ? {
          ...item,
          ...omdbService.normalizeOmdbItem(details),
        }
      : item;

    setSelectedItem(enrichedItem);
    setTrailerKey(await getTrailerKeyForItem(enrichedItem));
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedItem(null);
    setTrailerKey(null);
  };

  const handleToggleMyList = (item) => {
    const itemId = item.id || item._id;
    let updated;
    if (myListIds.includes(itemId)) {
      updated = myListIds.filter((id) => id !== itemId);
    } else {
      updated = [...myListIds, itemId];
    }
    setMyListIds(updated);
    localStorage.setItem('netstream_my_list', JSON.stringify(updated));
  };

  return (
    <div className="min-h-screen bg-[#141414] text-white flex flex-col justify-between pt-24 px-4 md:px-8">
      <Navbar />

      <main className="max-w-7xl mx-auto w-full flex-grow">
        <h1 className="text-3xl font-extrabold mb-2">Search Catalog</h1>
        <p className="text-gray-400 text-sm mb-4">Find your favorite movies, TV shows, and series.</p>

        <SearchBar
          value={query}
          onChange={setQuery}
          onSubmit={handleSearchSubmit}
          onClear={handleClearSearch}
        />

        {error && <ErrorMessage message={error} />}

        {loading ? (
          <Loader />
        ) : (
          <div>
            {query && (
              <h2 className="text-xl font-semibold mb-4 text-gray-300">
                Results for &quot;<span className="text-white">{query}</span>&quot; ({results.length})
              </h2>
            )}
            <MovieGrid
              items={results}
              onOpenModal={handleOpenModal}
              onPlay={handleOpenModal}
              myListIds={myListIds}
              onToggleMyList={handleToggleMyList}
            />
          </div>
        )}
      </main>

      <MovieModal
        item={selectedItem}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        trailerKey={trailerKey}
        onPlay={handleOpenModal}
        isInMyList={selectedItem && myListIds.includes(selectedItem.id)}
        onToggleMyList={handleToggleMyList}
      />

      <Footer />
    </div>
  );
};

export default Search;
