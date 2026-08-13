import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Search, User, LogOut, Menu, X } from 'lucide-react';
import NetflixLogo from './NetflixLogo';

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <nav
      className={`fixed top-0 w-full z-50 transition-colors duration-300 ${
        isScrolled ? 'bg-[#141414]/95 backdrop-blur-sm shadow-md' : 'bg-gradient-to-b from-black/80 via-black/40 to-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-4 flex items-center justify-between">
        {/* Left Section: Logo & Links */}
        <div className="flex items-center gap-8">
          <Link to="/home" className="flex items-center">
            <NetflixLogo className="h-7 md:h-8" />
          </Link>

          <div className="hidden md:flex items-center gap-6 text-sm font-medium">
            <Link
              to="/home"
              className={`hover:text-gray-300 transition ${
                location.pathname === '/home' ? 'text-white font-bold' : 'text-gray-400'
              }`}
            >
              Home
            </Link>
            <Link
              to="/home?type=tv"
              className="text-gray-400 hover:text-gray-300 transition"
            >
              TV Shows
            </Link>
            <Link
              to="/home?type=movie"
              className="text-gray-400 hover:text-gray-300 transition"
            >
              Movies
            </Link>
            <Link
              to="/my-list"
              className={`hover:text-gray-300 transition ${
                location.pathname === '/my-list' ? 'text-white font-bold' : 'text-gray-400'
              }`}
            >
              My List
            </Link>
          </div>
        </div>

        {/* Right Section: Search & Profile */}
        <div className="flex items-center gap-4">
          {/* Search Toggle / Input */}
          <form onSubmit={handleSearchSubmit} className="relative flex items-center">
            <button
              type="button"
              onClick={() => setIsSearchOpen(!isSearchOpen)}
              className="text-gray-300 hover:text-white p-1 focus:outline-none"
              aria-label="Search"
            >
              <Search className="w-5 h-5" />
            </button>
            {isSearchOpen && (
              <input
                type="text"
                placeholder="Titles, people, genres..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="ml-2 bg-black/80 border border-zinc-700 text-white text-sm px-3 py-1 rounded focus:outline-none focus:border-red-600 transition w-36 sm:w-56"
                autoFocus
              />
            )}
          </form>

          {/* User Profile Dropdown */}
          <div className="relative">
            <button
              onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
              className="flex items-center gap-2 text-sm font-medium focus:outline-none"
            >
              <div className="w-8 h-8 rounded bg-red-600 flex items-center justify-center text-white font-bold">
                N
              </div>
            </button>

            {isProfileMenuOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-zinc-900 border border-zinc-800 rounded shadow-xl py-2 z-50">
                <Link
                  to="/profile"
                  onClick={() => setIsProfileMenuOpen(false)}
                  className="flex items-center gap-2 px-4 py-2 text-sm text-gray-300 hover:bg-zinc-800 hover:text-white"
                >
                  <User className="w-4 h-4" /> Profile
                </Link>
                <Link
                  to="/my-list"
                  onClick={() => setIsProfileMenuOpen(false)}
                  className="flex items-center gap-2 px-4 py-2 text-sm text-gray-300 hover:bg-zinc-800 hover:text-white"
                >
                  My List
                </Link>
                <hr className="border-zinc-800 my-1" />
                <Link
                  to="/login"
                  onClick={() => setIsProfileMenuOpen(false)}
                  className="flex items-center gap-2 px-4 py-2 text-sm text-red-500 hover:bg-zinc-800 hover:text-red-400"
                >
                  <LogOut className="w-4 h-4" /> Sign Out
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Toggle Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden text-gray-300 hover:text-white focus:outline-none"
          >
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-zinc-950 border-b border-zinc-800 px-6 py-4 flex flex-col gap-3">
          <Link
            to="/home"
            onClick={() => setIsMobileMenuOpen(false)}
            className="text-gray-300 hover:text-white py-1"
          >
            Home
          </Link>
          <Link
            to="/home?type=tv"
            onClick={() => setIsMobileMenuOpen(false)}
            className="text-gray-300 hover:text-white py-1"
          >
            TV Shows
          </Link>
          <Link
            to="/home?type=movie"
            onClick={() => setIsMobileMenuOpen(false)}
            className="text-gray-300 hover:text-white py-1"
          >
            Movies
          </Link>
          <Link
            to="/my-list"
            onClick={() => setIsMobileMenuOpen(false)}
            className="text-gray-300 hover:text-white py-1"
          >
            My List
          </Link>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
