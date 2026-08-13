import axios from 'axios';
import tmdbService from './tmdbService';

const ENV = import.meta.env || {};
const YOUTUBE_API_KEY = ENV.VITE_YOUTUBE_API_KEY || '';
const API_BASE_URL = ENV.VITE_API_BASE_URL || 'http://localhost:5000/api';
const OMDB_PROXY_URL = `${API_BASE_URL}/omdb`;
const YOUTUBE_SEARCH_URL = 'https://www.googleapis.com/youtube/v3/search';
export const FALLBACK_POSTER_URL = 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=342&auto=format&fit=crop';
export const FALLBACK_BACKDROP_URL = 'https://images.unsplash.com/photo-1574375927938-d5a98e8ffe85?q=80&w=1600&auto=format&fit=crop';

const omdbDetailsCache = new Map();
const youtubeTrailerCache = new Map();

const isValidOmdbImage = (url) => Boolean(url && url !== 'N/A');
const getTitle = (item) => item?.title || item?.name || item?.Title || '';
const getYear = (item) => {
  const value = item?.year || item?.Year || item?.release_date || item?.first_air_date || '';
  const match = String(value).match(/\d{4}/);
  return match ? match[0] : '';
};
const normalizeTitle = (title) =>
  String(title || '')
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .replace(/\s+/g, ' ');
const titleYearKey = (item) => `${normalizeTitle(getTitle(item))}|${getYear(item)}`;
const findTmdbTrailerCandidate = (results, title, year) => {
  const normalizedTitle = normalizeTitle(title);
  const normalizedYear = String(year || '').trim();

  const exactMatch = results.find((item) => {
    const itemTitle = normalizeTitle(getTitle(item));
    const itemYear = getYear(item);
    return itemTitle === normalizedTitle && (!normalizedYear || itemYear === normalizedYear);
  });

  if (exactMatch) return exactMatch;

  const titleMatch = results.find((item) => normalizeTitle(getTitle(item)).includes(normalizedTitle));
  return titleMatch || results[0] || null;
};

const runWithLimit = async (items, limit, worker) => {
  const results = new Array(items.length);
  let nextIndex = 0;

  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (nextIndex < items.length) {
      const currentIndex = nextIndex;
      nextIndex += 1;
      results[currentIndex] = await worker(items[currentIndex], currentIndex);
    }
  });

  await Promise.all(workers);
  return results;
};

export const getPosterUrl = (item, { fallback = FALLBACK_POSTER_URL } = {}) => {
  if (!item) return fallback;
  if (isValidOmdbImage(item.poster_url)) return item.poster_url;
  if (isValidOmdbImage(item.Poster)) return item.Poster;
  if (item.poster_path) return `https://image.tmdb.org/t/p/w342${item.poster_path}`;
  if (item.backdrop_path) return `https://image.tmdb.org/t/p/w500${item.backdrop_path}`;
  return fallback;
};

export const getBackdropUrl = (item, { fallback = FALLBACK_BACKDROP_URL } = {}) => {
  if (!item) return fallback;
  if (item.backdrop_path) return `https://image.tmdb.org/t/p/original${item.backdrop_path}`;
  if (item.poster_path) return `https://image.tmdb.org/t/p/original${item.poster_path}`;
  if (isValidOmdbImage(item.poster_url)) return item.poster_url;
  if (isValidOmdbImage(item.Poster)) return item.Poster;
  return fallback;
};

export const omdbService = {
  // Fetch detailed movie info by title or IMDb ID from OMDB API
  getDetailsByTitle: async (title, year = '') => {
    if (!title) return null;
    const cacheKey = `title:${normalizeTitle(title)}:${year || ''}`;
    if (omdbDetailsCache.has(cacheKey)) {
      return omdbDetailsCache.get(cacheKey);
    }

    const request = axios.get(`${OMDB_PROXY_URL}/title`, {
      params: {
        title,
        year,
      },
    }).then((response) => {
      if (response.data && response.data.Response === 'True') {
        return response.data;
      }
      return null;
    }).catch((error) => {
      console.warn(`OMDB API request failed for title [${title}]:`, error.message);
      return null;
    });

    omdbDetailsCache.set(cacheKey, request);
    try {
      const data = await request;
      if (!data) omdbDetailsCache.delete(cacheKey);
      return data;
    } catch {
      omdbDetailsCache.delete(cacheKey);
      return null;
    }
  },

  // Fetch details by IMDb ID
  getDetailsById: async (imdbId) => {
    if (!imdbId) return null;
    const cacheKey = `id:${imdbId}`;
    if (omdbDetailsCache.has(cacheKey)) {
      return omdbDetailsCache.get(cacheKey);
    }

    const request = axios.get(`${OMDB_PROXY_URL}/id`, {
      params: {
        id: imdbId,
      },
    }).then((response) => {
      if (response.data && response.data.Response === 'True') {
        return response.data;
      }
      return null;
    }).catch((error) => {
      console.warn(`OMDB API request failed for ID [${imdbId}]:`, error.message);
      return null;
    });

    omdbDetailsCache.set(cacheKey, request);
    try {
      const data = await request;
      if (!data) omdbDetailsCache.delete(cacheKey);
      return data;
    } catch {
      omdbDetailsCache.delete(cacheKey);
      return null;
    }
  },

  // Search OMDB for movies by query string
  searchMovies: async (query, page = 1, type = '') => {
    if (!query) return [];
    try {
      const response = await axios.get(`${OMDB_PROXY_URL}/search`, {
        params: {
          q: query,
          page,
          type,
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

  // Fetch multiple movies by their titles and return normalized data
  fetchMoviesByTitles: async (titles) => {
    const results = await runWithLimit(titles, 6, async (t) => {
      const title = typeof t === 'string' ? t : t.title;
      const year = typeof t === 'string' ? '' : t.year || '';
      const data = await omdbService.getDetailsByTitle(title, year);
      return data;
    });

    return results
      .filter(Boolean)
      .map((item) => omdbService.normalizeOmdbItem(item));
  },

  // Fetch every curated row with shared caching so duplicate titles only hit OMDB once
  fetchCuratedCollections: async (collections) => {
    const entries = Object.entries(collections);
    const uniqueTitles = new Map();

    entries.forEach(([, items]) => {
      items.forEach((item) => {
        uniqueTitles.set(titleYearKey(item), item);
      });
    });

    const fetched = await runWithLimit(Array.from(uniqueTitles.entries()), 8, async ([key, item]) => {
      const data = await omdbService.getDetailsByTitle(item.title, item.year || '');
      return [key, data ? omdbService.normalizeOmdbItem(data) : null];
    });
    const byKey = new Map(fetched);

    return Object.fromEntries(
      entries.map(([collectionName, items]) => [
        collectionName,
        items.map((item) => byKey.get(titleYearKey(item))).filter(Boolean),
      ])
    );
  },

  // Fetch multiple movies by OMDB search queries for a category
  fetchCategoryMovies: async (queries) => {
    const allResults = [];
    const seenIds = new Set();

    for (const query of queries) {
      const items = await omdbService.searchMovies(query, 1, 'movie');
      for (const item of items) {
        if (!seenIds.has(item.imdbID)) {
          seenIds.add(item.imdbID);
          allResults.push(omdbService.normalizeSearchItem(item));
        }
      }
    }
    return allResults;
  },

  // Normalize an OMDB search result item to our app's format
  normalizeSearchItem: (item) => ({
    id: item.imdbID,
    imdbID: item.imdbID,
    title: item.Title,
    name: item.Title,
    poster_path: null,
    poster_url: item.Poster !== 'N/A' ? item.Poster : null,
    backdrop_path: null,
    overview: '',
    vote_average: 0,
    release_date: item.Year,
    media_type: item.Type === 'series' ? 'tv' : 'movie',
    _source: 'omdb',
  }),

  // Normalize a full OMDB detail item to our app's format
  normalizeOmdbItem: (item) => ({
    id: item.imdbID,
    imdbID: item.imdbID,
    title: item.Title,
    name: item.Title,
    poster_path: null,
    poster_url: item.Poster !== 'N/A' ? item.Poster : null,
    backdrop_path: null,
    overview: item.Plot !== 'N/A' ? item.Plot : '',
    vote_average: item.imdbRating && item.imdbRating !== 'N/A' ? parseFloat(item.imdbRating) : 0,
    release_date: item.Released !== 'N/A' ? item.Released : item.Year,
    media_type: item.Type === 'series' ? 'tv' : 'movie',
    genre: item.Genre,
    director: item.Director,
    actors: item.Actors,
    awards: item.Awards,
    rated: item.Rated,
    runtime: item.Runtime,
    country: item.Country,
    _source: 'omdb',
  }),
};

// ——— Curated movie lists (real popular/new movies) ———

export const CURATED_MOVIES = {
  trending: [
    { title: 'Oppenheimer', year: '2023' },
    { title: 'Dune: Part Two', year: '2024' },
    { title: 'The Batman', year: '2022' },
    { title: 'Spider-Man: Across the Spider-Verse', year: '2023' },
    { title: 'Barbie', year: '2023' },
    { title: 'Killers of the Flower Moon', year: '2023' },
    { title: 'Poor Things', year: '2023' },
    { title: 'John Wick: Chapter 4', year: '2023' },
    { title: 'Guardians of the Galaxy Vol. 3', year: '2023' },
    { title: 'The Holdovers', year: '2023' },
  ],

  popularMovies: [
    { title: 'Inception', year: '2010' },
    { title: 'Interstellar', year: '2014' },
    { title: 'The Dark Knight', year: '2008' },
    { title: 'Parasite', year: '2019' },
    { title: 'Avengers: Endgame', year: '2019' },
    { title: 'The Shawshank Redemption', year: '1994' },
    { title: 'Pulp Fiction', year: '1994' },
    { title: 'Fight Club', year: '1999' },
    { title: 'Forrest Gump', year: '1994' },
    { title: 'The Matrix', year: '1999' },
    { title: 'Whiplash', year: '2014' },
    { title: 'Django Unchained', year: '2012' },
    { title: 'The Wolf of Wall Street', year: '2013' },
    { title: 'Mad Max: Fury Road', year: '2015' },
  ],

  topRated: [
    { title: 'The Godfather', year: '1972' },
    { title: 'The Shawshank Redemption', year: '1994' },
    { title: 'Schindler\'s List', year: '1993' },
    { title: '12 Angry Men', year: '1957' },
    { title: 'The Lord of the Rings: The Return of the King', year: '2003' },
    { title: 'The Godfather Part II', year: '1974' },
    { title: 'The Dark Knight', year: '2008' },
    { title: 'Goodfellas', year: '1990' },
    { title: 'Fight Club', year: '1999' },
    { title: 'City of God', year: '2002' },
  ],

  action: [
    { title: 'John Wick: Chapter 4', year: '2023' },
    { title: 'Mission: Impossible - Dead Reckoning Part One', year: '2023' },
    { title: 'Top Gun: Maverick', year: '2022' },
    { title: 'Extraction 2', year: '2023' },
    { title: 'The Raid: Redemption', year: '2011' },
    { title: 'Mad Max: Fury Road', year: '2015' },
    { title: 'Gladiator', year: '2000' },
    { title: 'Die Hard', year: '1988' },
    { title: 'The Dark Knight Rises', year: '2012' },
    { title: 'Kill Bill: Vol. 1', year: '2003' },
  ],

  sciFi: [
    { title: 'Dune: Part Two', year: '2024' },
    { title: 'Blade Runner 2049', year: '2017' },
    { title: 'Arrival', year: '2016' },
    { title: 'The Martian', year: '2015' },
    { title: 'Ex Machina', year: '2014' },
    { title: 'Interstellar', year: '2014' },
    { title: 'Annihilation', year: '2018' },
    { title: 'Everything Everywhere All at Once', year: '2022' },
    { title: 'Tenet', year: '2020' },
    { title: 'Gravity', year: '2013' },
  ],

  horror: [
    { title: 'Get Out', year: '2017' },
    { title: 'Hereditary', year: '2018' },
    { title: 'A Quiet Place', year: '2018' },
    { title: 'The Conjuring', year: '2013' },
    { title: 'It', year: '2017' },
    { title: 'Midsommar', year: '2019' },
    { title: 'Us', year: '2019' },
    { title: 'The Shining', year: '1980' },
    { title: 'Nope', year: '2022' },
    { title: 'The Exorcist', year: '1973' },
  ],

  comedy: [
    { title: 'The Grand Budapest Hotel', year: '2014' },
    { title: 'Superbad', year: '2007' },
    { title: 'The Hangover', year: '2009' },
    { title: 'Knives Out', year: '2019' },
    { title: 'Glass Onion', year: '2022' },
    { title: 'Jojo Rabbit', year: '2019' },
    { title: 'The Big Lebowski', year: '1998' },
    { title: 'Borat', year: '2006' },
    { title: 'Step Brothers', year: '2008' },
    { title: 'Bridesmaids', year: '2011' },
  ],

  tvShows: [
    { title: 'Breaking Bad', year: '2008' },
    { title: 'Stranger Things', year: '2016' },
    { title: 'Game of Thrones', year: '2011' },
    { title: 'The Last of Us', year: '2023' },
    { title: 'Wednesday', year: '2022' },
    { title: 'The Bear', year: '2022' },
    { title: 'Squid Game', year: '2021' },
    { title: 'Dark', year: '2017' },
    { title: 'Peaky Blinders', year: '2013' },
    { title: 'Money Heist', year: '2017' },
    { title: 'The Witcher', year: '2019' },
    { title: 'Ozark', year: '2017' },
  ],

  topRatedTv: [
    { title: 'Breaking Bad', year: '2008' },
    { title: 'Chernobyl', year: '2019' },
    { title: 'Band of Brothers', year: '2001' },
    { title: 'The Wire', year: '2002' },
    { title: 'The Sopranos', year: '1999' },
    { title: 'True Detective', year: '2014' },
    { title: 'Sherlock', year: '2010' },
    { title: 'Narcos', year: '2015' },
    { title: 'Mindhunter', year: '2017' },
    { title: 'Fargo', year: '2014' },
  ],

  crime: [
    { title: 'The Departed', year: '2006' },
    { title: 'No Country for Old Men', year: '2007' },
    { title: 'Sicario', year: '2015' },
    { title: 'Se7en', year: '1995' },
    { title: 'Zodiac', year: '2007' },
    { title: 'Heat', year: '1995' },
    { title: 'The Silence of the Lambs', year: '1991' },
    { title: 'Gone Girl', year: '2014' },
    { title: 'Prisoners', year: '2013' },
    { title: 'Nightcrawler', year: '2014' },
  ],

  documentaries: [
    { title: 'Free Solo', year: '2018' },
    { title: 'The Social Dilemma', year: '2020' },
    { title: 'My Octopus Teacher', year: '2020' },
    { title: 'Blackfish', year: '2013' },
    { title: 'Won\'t You Be My Neighbor?', year: '2018' },
    { title: 'Icarus', year: '2017' },
    { title: 'The Act of Killing', year: '2012' },
    { title: '13th', year: '2016' },
    { title: 'Apollo 11', year: '2019' },
    { title: 'Jiro Dreams of Sushi', year: '2011' },
  ],

  bollywood: [
    { title: 'Dangal', year: '2016' },
    { title: '3 Idiots', year: '2009' },
    { title: 'Pathaan', year: '2023' },
    { title: 'Jawan', year: '2023' },
    { title: 'Animal', year: '2023' },
    { title: 'Kabir Singh', year: '2019' },
    { title: 'Bajrangi Bhaijaan', year: '2015' },
    { title: 'PK', year: '2014' },
  ],
};

// ——— Known YouTube trailer keys (reliable mapping) ———
export const TRAILER_MAP = {
  'tt15398776': 'bK6ldnjE3Y0', // Oppenheimer
  'tt15239678': 'Way9Dexny3w', // Dune: Part Two
  'tt1877830':  'mqqft2x_Aa4', // The Batman
  'tt9362722':  'cqGjhVJWtEg', // Spider-Man: Across the Spider-Verse
  'tt1517268':  'pBk4NYhWNMM', // Barbie
  'tt5906664':  'EP34Yoxs3FQ', // Killers of the Flower Moon
  'tt14230458': 'RlbR5N6veqw', // Poor Things
  'tt10366206': 'qEVUtrk8_B4', // John Wick: Chapter 4
  'tt6791350':  'u3V5KDHRQvk', // Guardians of the Galaxy Vol. 3
  'tt14849194': 'AhKLpJmHhIg', // The Holdovers
  'tt1375666':  'YoHD9XEInc0', // Inception
  'tt0816692':  'zSWdZVtXT7E', // Interstellar
  'tt0468569':  'EXeTwQWrcwY', // The Dark Knight
  'tt6751668':  'SEUXfv87Wpk', // Parasite
  'tt4154796':  'TcMBFSGVi1c', // Avengers: Endgame
  'tt0111161':  '6hB3S9bIaco', // The Shawshank Redemption
  'tt0110912':  's7EdQ4FqbhY', // Pulp Fiction
  'tt0137523':  'SUXWAEX2jlg', // Fight Club
  'tt0109830':  'bLvqoHBptjg', // Forrest Gump
  'tt0133093':  'vKQi3bBA1y8', // The Matrix
  'tt2582802':  '7d_jQycdQGo', // Whiplash
  'tt1853728':  '0fUCuvNlOCg', // Django Unchained
  'tt0993846':  'iszwuX1AK6A', // The Wolf of Wall Street
  'tt1392190':  'hEJnMQG9ev8', // Mad Max: Fury Road
  'tt0068646':  'sY1S34973zA', // The Godfather
  'tt0108052':  's_x_4UElTDI', // Schindler's List
  'tt0050083':  'TEN-2uTi2c0', // 12 Angry Men
  'tt0167260':  'r5X-hFf6Bwo', // LOTR: Return of the King
  'tt0071562':  'qJr92K_hKl0', // The Godfather Part II
  'tt0099685':  'qo5jJpHtI1Y', // Goodfellas
  'tt0317248':  'dcUOO4Itgmw', // City of God
  'tt9603212':  '0oBx7Jg4m-o', // Mission Impossible Dead Reckoning
  'tt1745960':  'giXco2jaZ_4', // Top Gun: Maverick
  'tt12263384': 'Y274jZs5s7s', // Extraction 2
  'tt1899353':  'PkVbF3-FzuU', // The Raid
  'tt1345836':  'g8evyE9TuYk', // The Dark Knight Rises
  'tt0266697':  '7kSuas6mRpk', // Kill Bill Vol. 1
  'tt1160419':  'gnt5wP4Gm8Y', // Blade Runner 2049
  'tt2543164':  'tFMo3UJ4B4g', // Arrival
  'tt3659388':  'ej3ioOneTy8', // The Martian
  'tt0470752':  'EoQuVnKhxaM', // Ex Machina
  'tt4154756':  '6ZfuNTqbHE8', // Avengers: Infinity War
  'tt6857112':  '8g18jFHCLXk', // Annihilation
  'tt6710474':  'wxN1T1qdQ1E', // Everything Everywhere All at Once
  'tt6723592':  'LdOM0x0XDMo', // Tenet
  'tt1454468':  'OiTiKOy59o4', // Gravity
  'tt5052448':  'DzfpyUB60YY', // Get Out
  'tt7784604':  'V6wWKNij_1M', // Hereditary
  'tt6644200':  'WR7cc5t7tv8', // A Quiet Place
  'tt1457767':  'k10ETZ41q5o', // The Conjuring
  'tt1396484':  'xKJmEC5ieOk', // It (2017)
  'tt8772262':  '1Vnghdsjmd0', // Midsommar
  'tt6857572':  'hNCmb-4oXJA', // Us
  'tt0081505':  '5Cb3ik6zP2I', // The Shining
  'tt10954984': 'In8fuzj3gck', // Nope
  'tt0070047':  'YDGw1MTEe9k', // The Exorcist
  'tt2278388':  '1Fg5iWmQjwk', // The Grand Budapest Hotel
  'tt0829482':  'LYHaVxuJ-cQ', // Superbad
  'tt1119646':  'tcdUhdOlz9M', // The Hangover
  'tt8946378':  'qGqiGp6_1Bs', // Knives Out
  'tt11564570': '9yzMVuf2Wew', // Glass Onion
  'tt2584384':  'tL4McUzXfFI', // Jojo Rabbit
  'tt0118715':  'cd-go0oBF4Y', // The Big Lebowski
  'tt0443453':  'jWABaXfnHMo', // Borat
  'tt0838283':  'RiLtlP0M0IA', // Step Brothers
  'tt1478338':  'FNppLrmdyug', // Bridesmaids
  'tt0903747':  'HhesaQXLuRY', // Breaking Bad
  'tt4574334':  'b9EkMc79ZSU', // Stranger Things
  'tt0944947':  'KPLWWIOCOOQ', // Game of Thrones
  'tt3581920':  'uLtkt8BonwM', // The Last of Us
  'tt13443470': 'Di310WS8zLk', // Wednesday
  'tt14452776': 'y-cqqAJIXhs', // The Bear
  'tt10919420': 'oqxAJKy0ii4', // Squid Game
  'tt5753856':  'rrwycJ08PSA', // Dark
  'tt2442560':  'oVzVdvGIC7U', // Peaky Blinders
  'tt6468322':  '_InqQJRqGW4', // Money Heist
  'tt5180504':  'ndl1W4ltcmg', // The Witcher
  'tt5071412':  'JqMm2WMfW_w', // Ozark
  'tt7366338':  's9APLXM9Ei8', // Chernobyl
  'tt0185906':  'O53GhIPpWSU', // Band of Brothers
  'tt0306414':  '9qK-VGjMr8A', // The Wire
  'tt0141842':  'KMx4iFcozK0', // The Sopranos
  'tt2356777':  'fVQUcaO4AvE', // True Detective
  'tt1475582':  'xvFZjo5PgG0', // Sherlock
  'tt2707408':  'xl_TrvIIcBY', // Narcos
  'tt5290382':  '7gZCfRD_zWE', // Mindhunter
  'tt2802850':  'jgx0a-JuoZE', // Fargo
  'tt0407887':  'iHnJQRxYABo', // The Departed
  'tt0477348':  '38A__WT3-oU', // No Country for Old Men
  'tt3397884':  'G8tlEbhMEIo', // Sicario
  'tt0114369':  'znmZoVkCjpI', // Se7en
  'tt0443706':  'yNncHPl1UXg', // Zodiac
  'tt0113277':  'gv1S22cBqBQ', // Heat
  'tt0102926':  'W6Mm8Sbe__o', // The Silence of the Lambs
  'tt2267998':  '-GNc4fQ6r3g', // Gone Girl
  'tt1392214':  'bpXfcTF6iVk', // Prisoners
  'tt2872718':  'X8RhC0yyQGI', // Nightcrawler
  'tt7775622':  '3CxtK7-XtE0', // Free Solo
  'tt11464826': 'uaaC57tcci0', // The Social Dilemma
  'tt12888462': '3s0LTDhqe5A', // My Octopus Teacher
  'tt2545118':  'fLOlBJrUy0A', // Blackfish
  'tt7681902':  'FhwktRDG_aQ', // Won't You Be My Neighbor?
  'tt6333060':  'qXoRdSTrR-4', // Icarus
  'tt2375605':  'SD5oMxbMcHM', // The Act of Killing
  'tt5895028':  'krfcq5pF8u8', // 13th
  'tt8760684':  'C36P9MxdsgU', // Apollo 11
  'tt1772925':  'M-aGPniFvS0', // Jiro Dreams of Sushi
  'tt0848228':  'eOrNdBpGMv8', // The Avengers
};

// Function to get YouTube trailer key for a movie by IMDb ID or normalized item
export const getTrailerKey = (itemOrId) => {
  const imdbID = typeof itemOrId === 'string'
    ? itemOrId
    : itemOrId?.imdbID || itemOrId?.id;

  return TRAILER_MAP[imdbID] || null;
};

export const getTrailerKeyForItem = async (item) => {
  const knownKey = getTrailerKey(item);
  if (knownKey) return knownKey;

  const title = getTitle(item);
  if (!title) return null;

  const year = getYear(item);
  const cacheKey = `${normalizeTitle(title)}:${year}`;
  if (youtubeTrailerCache.has(cacheKey)) {
    return youtubeTrailerCache.get(cacheKey);
  }

  const request = (async () => {
    if (YOUTUBE_API_KEY) {
      try {
        const response = await axios.get(YOUTUBE_SEARCH_URL, {
          params: {
            key: YOUTUBE_API_KEY,
            part: 'snippet',
            maxResults: 1,
            q: `${title} ${year} official trailer`.trim(),
            type: 'video',
            videoEmbeddable: 'true',
            safeSearch: 'none',
          },
        });

        const videoKey = response.data?.items?.[0]?.id?.videoId || null;
        if (videoKey) return videoKey;
      } catch (error) {
        console.warn(`YouTube trailer search failed for [${title}]:`, error.message);
      }
    }

    try {
      const tmdbResults = await tmdbService.searchMulti(year ? `${title} ${year}` : title);
      const candidate = findTmdbTrailerCandidate(tmdbResults, title, year);
      if (!candidate?.id) return null;

      const mediaType = candidate.media_type === 'tv' ? 'tv' : 'movie';
      return await tmdbService.getVideos(candidate.id, mediaType);
    } catch (error) {
      console.warn(`TMDB trailer lookup failed for [${title}]:`, error.message);
      return null;
    }
  })();

  youtubeTrailerCache.set(cacheKey, request);
  return request;
};

export default omdbService;
