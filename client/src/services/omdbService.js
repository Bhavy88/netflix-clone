import axios from 'axios';

const OMDB_API_KEY = import.meta.env.VITE_OMDB_API_KEY || 'trilogy';
const BASE_URL = 'https://www.omdbapi.com/';

export const omdbService = {
  // Fetch detailed movie info by title or IMDb ID from OMDB API
  getDetailsByTitle: async (title, year = '') => {
    if (!title) return null;
    try {
      const response = await axios.get(BASE_URL, {
        params: {
          apikey: OMDB_API_KEY,
          t: title,
          y: year,
          plot: 'full',
        },
      });

      if (response.data && response.data.Response === 'True') {
        return response.data;
      }
      return null;
    } catch (error) {
      console.warn(`OMDB API request failed for title [${title}]:`, error.message);
      return null;
    }
  },

  // Search OMDB for movies by query string
  searchMovies: async (query, page = 1) => {
    if (!query) return [];
    try {
      const response = await axios.get(BASE_URL, {
        params: {
          apikey: OMDB_API_KEY,
          s: query,
          page: page,
        },
      });

      if (response.data && response.data.Response === 'True') {
        return response.data.Search || [];
      }
      return [];
    } catch (error) {
      console.warn(`OMDB API search failed for [${query}]:`, error.message);
      return [];
    }
  },
};

export default omdbService;
