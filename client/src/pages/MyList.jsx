import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import MovieGrid from '../components/MovieGrid';
import MovieModal from '../components/MovieModal';
import Footer from '../components/Footer';
import Loader from '../components/Loader';
import omdbService, { getTrailerKeyForItem } from '../services/omdbService';

const MyList = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [selectedItem, setSelectedItem] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [trailerKey, setTrailerKey] = useState(null);

  // Saved IDs
  const [myListIds, setMyListIds] = useState(() => {
    const saved = localStorage.getItem('netstream_my_list');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    const loadMyListItems = async () => {
      setLoading(true);
      if (myListIds.length === 0) {
        setItems([]);
        setLoading(false);
        return;
      }

      try {
        const savedItems = await Promise.all(
          myListIds
            .filter((id) => typeof id === 'string' && id.startsWith('tt'))
            .map(async (id) => {
              const details = await omdbService.getDetailsById(id);
              return details ? omdbService.normalizeOmdbItem(details) : null;
            })
        );

        setItems(savedItems.filter(Boolean));
      } catch (err) {
        console.error('Failed to load saved watchlist:', err);
      } finally {
        setLoading(false);
      }
    };

    loadMyListItems();
  }, [myListIds]);

  const handleOpenModal = async (item) => {
    setSelectedItem(item);
    setIsModalOpen(true);
    setTrailerKey(null);
    setTrailerKey(await getTrailerKeyForItem(item));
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
        <h1 className="text-3xl font-extrabold mb-2">My List</h1>
        <p className="text-gray-400 text-sm mb-6">Your saved movies and TV shows.</p>

        {loading ? (
          <Loader />
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-400 gap-4">
            <p className="text-lg">Your watchlist is currently empty.</p>
            <p className="text-sm text-gray-500">Explore movies and TV shows and click &quot;+ Add to My List&quot; to save them here.</p>
          </div>
        ) : (
          <MovieGrid
            items={items}
            onOpenModal={handleOpenModal}
            onPlay={handleOpenModal}
            myListIds={myListIds}
            onToggleMyList={handleToggleMyList}
          />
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

export default MyList;
