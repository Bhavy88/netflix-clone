const OMDB_API_BASE_URL = 'https://www.omdbapi.com/';

const getOmdbApiKey = () => process.env.OMDB_API_KEY || process.env.VITE_OMDB_API_KEY;

const fetchOmdb = async (params) => {
  const apiKey = getOmdbApiKey();
  if (!apiKey) {
    return { status: 500, body: { message: 'OMDB_API_KEY is not configured on the server' } };
  }

  const url = new URL(OMDB_API_BASE_URL);
  Object.entries({ apikey: apiKey, ...params }).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      url.searchParams.set(key, String(value));
    }
  });

  const response = await fetch(url);
  if (!response.ok) {
    return { status: response.status, body: { message: 'Failed to reach OMDB' } };
  }

  const data = await response.json();
  if (!data || data.Response === 'False') {
    return {
      status: 200,
      body: data || { Response: 'False', Error: 'No data returned from OMDB' },
    };
  }

  return { status: 200, body: data };
};

export const searchOmdb = async (req, res) => {
  try {
    const { q, page = 1, type = '' } = req.query;

    if (!q) {
      return res.status(400).json({ message: 'Query is required' });
    }

    const result = await fetchOmdb({ s: q, page, type });
    return res.status(result.status).json(result.body);
  } catch (error) {
    return res.status(500).json({ message: error.message || 'OMDB search failed' });
  }
};

export const getOmdbByTitle = async (req, res) => {
  try {
    const { title, year = '' } = req.query;

    if (!title) {
      return res.status(400).json({ message: 'Title is required' });
    }

    const result = await fetchOmdb({ t: title, y: year, plot: 'full' });
    return res.status(result.status).json(result.body);
  } catch (error) {
    return res.status(500).json({ message: error.message || 'OMDB title lookup failed' });
  }
};

export const getOmdbById = async (req, res) => {
  try {
    const { id } = req.query;

    if (!id) {
      return res.status(400).json({ message: 'ID is required' });
    }

    const result = await fetchOmdb({ i: id, plot: 'full' });
    return res.status(result.status).json(result.body);
  } catch (error) {
    return res.status(500).json({ message: error.message || 'OMDB ID lookup failed' });
  }
};