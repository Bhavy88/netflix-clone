import axios from 'axios';

const BASE_URL = import.meta.env.VITE_TMDB_BASE_URL || 'https://api.themoviedb.org/3';
const API_KEY = import.meta.env.VITE_TMDB_API_KEY || '89569ce45903b683ef63f8ce72e90f2d';

// Create central Axios instance for TMDB requests
const tmdbClient = axios.create({
  baseURL: BASE_URL,
  params: {
    api_key: API_KEY,
  },
});

/**
 * Fallback Mock Data used when TMDB API key is invalid or request fails
 */
const mockMediaItems = [
  {
    id: 101,
    title: 'Stranger Things',
    name: 'Stranger Things',
    overview: 'When a young boy vanishes, a small town uncovers a mystery involving secret experiments, terrifying supernatural forces and one strange little girl.',
    backdrop_path: '/56v2Kj2RCUtLrMyzLSoXYvuaz8M.jpg',
    poster_path: '/49WJfeN0moxb9IPfGn8AIqMGskD.jpg',
    vote_average: 8.6,
    release_date: '2016-07-15',
    first_air_date: '2016-07-15',
    media_type: 'tv',
  },
  {
    id: 102,
    title: 'The Dark Knight',
    name: 'The Dark Knight',
    overview: 'When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological and physical tests of his ability to fight injustice.',
    backdrop_path: '/nMKmy8FiJRiHKBD9wD8nWflrmB8.jpg',
    poster_path: '/qJ2tW6WMUDux911r6m7haRef0WH.jpg',
    vote_average: 8.5,
    release_date: '2008-07-18',
    media_type: 'movie',
  },
  {
    id: 103,
    title: 'Inception',
    name: 'Inception',
    overview: 'Cobb, a skilled thief who steals corporate secrets through dream-sharing technology, is given the inverse task of planting an idea into the mind of a C.E.O.',
    backdrop_path: '/8ZTVqvKDQ8emSGUEMjsS4yHAu4P.jpg',
    poster_path: '/oYuLE1sZstB12t9iTfE2pxt2vFw.jpg',
    vote_average: 8.4,
    release_date: '2010-07-16',
    media_type: 'movie',
  },
  {
    id: 104,
    title: 'Wednesday',
    name: 'Wednesday',
    overview: 'Smart, sarcastic and a little dead inside, Wednesday Addams investigates a murder spree while making new friends — and foes — at Nevermore Academy.',
    backdrop_path: '/iHSwvRVsRyxpX7FE7GbviaDvgGZ.jpg',
    poster_path: '/9PF2BDE2g2b2uGLW1gbapPrCeeI.jpg',
    vote_average: 8.5,
    first_air_date: '2022-11-23',
    media_type: 'tv',
  },
  {
    id: 105,
    title: 'Interstellar',
    name: 'Interstellar',
    overview: 'The adventures of a group of explorers who make use of a newly discovered wormhole to surpass the limitations on human space travel and conquer the vast distances involved in an interstellar voyage.',
    backdrop_path: '/xJHokMbljvjADYdit5fKjVQsX2f.jpg',
    poster_path: '/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg',
    vote_average: 8.4,
    release_date: '2014-11-05',
    media_type: 'movie',
  },
];

// Helper to safely execute TMDB API calls with error fallback
const safeFetch = async (endpoint, params = {}) => {
  try {
    const response = await tmdbClient.get(endpoint, { params });
    return response.data;
  } catch (error) {
    console.warn(`TMDB API call to [${endpoint}] failed. Returning mock data.`, error.message);
    return {
      results: mockMediaItems,
      page: 1,
      total_pages: 1,
      total_results: mockMediaItems.length,
    };
  }
};

export const tmdbService = {
  // Fetch Trending Content (all / movie / tv)
  getTrending: async (mediaType = 'all', timeWindow = 'week') => {
    const data = await safeFetch(`/trending/${mediaType}/${timeWindow}`);
    return data.results || mockMediaItems;
  },

  // Fetch Popular Movies
  getPopularMovies: async (page = 1) => {
    const data = await safeFetch('/movie/popular', { page });
    return data.results || mockMediaItems;
  },

  // Fetch Popular TV Shows
  getPopularTvShows: async (page = 1) => {
    const data = await safeFetch('/tv/popular', { page });
    return data.results || mockMediaItems;
  },

  // Fetch Top Rated Movies
  getTopRatedMovies: async (page = 1) => {
    const data = await safeFetch('/movie/top_rated', { page });
    return data.results || mockMediaItems;
  },

  // Fetch Top Rated TV Shows
  getTopRatedTvShows: async (page = 1) => {
    const data = await safeFetch('/tv/top_rated', { page });
    return data.results || mockMediaItems;
  },

  // Fetch Movies by Genre ID
  getMoviesByGenre: async (genreId, page = 1) => {
    const data = await safeFetch('/discover/movie', { with_genres: genreId, page });
    return data.results || mockMediaItems;
  },

  // Fetch TV Shows by Genre ID
  getTvByGenre: async (genreId, page = 1) => {
    const data = await safeFetch('/discover/tv', { with_genres: genreId, page });
    return data.results || mockMediaItems;
  },

  // Fetch Single Movie Details
  getMovieDetails: async (id) => {
    try {
      const response = await tmdbClient.get(`/movie/${id}`);
      return response.data;
    } catch (error) {
      return mockMediaItems.find(m => m.id === Number(id)) || mockMediaItems[0];
    }
  },

  // Fetch Single TV Details
  getTvDetails: async (id) => {
    try {
      const response = await tmdbClient.get(`/tv/${id}`);
      return response.data;
    } catch (error) {
      return mockMediaItems.find(m => m.id === Number(id)) || mockMediaItems[0];
    }
  },

  // Fetch Videos / Trailers for Movie or TV
  getVideos: async (id, mediaType = 'movie') => {
    try {
      const response = await tmdbClient.get(`/${mediaType}/${id}/videos`);
      const videos = response.data.results || [];
      // Find trailer or teaser
      const trailer = videos.find(
        (v) => v.site === 'YouTube' && (v.type === 'Trailer' || v.type === 'Teaser')
      );
      return trailer ? trailer.key : (videos[0]?.key || null);
    } catch (error) {
      return 'dQw4w9WgXcQ'; // Fallback video key
    }
  },

  // Search Movies & TV Shows
  searchMulti: async (query, page = 1) => {
    if (!query) return [];
    const data = await safeFetch('/search/multi', { query, page });
    return data.results || mockMediaItems;
  },
};

export default tmdbService;
