import User from '../models/User.js';

// @desc    Get logged in user's Watchlist (My List)
// @route   GET /api/my-list
// @access  Private
export const getMyList = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user.myList);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Error fetching watchlist' });
  }
};

// @desc    Add movie/show to user's Watchlist
// @route   POST /api/my-list
// @access  Private
export const addToMyList = async (req, res) => {
  try {
    const { id, title, name, poster_path, backdrop_path, media_type, vote_average, release_date } = req.body;

    if (!id) {
      return res.status(400).json({ message: 'Media item ID is required' });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check if already in list
    const alreadyExists = user.myList.some((item) => item.id === Number(id));
    if (alreadyExists) {
      return res.status(400).json({ message: 'Item already in your list' });
    }

    user.myList.push({
      id: Number(id),
      title: title || name || 'Untitled',
      name: name || title || 'Untitled',
      poster_path,
      backdrop_path,
      media_type: media_type || 'movie',
      vote_average,
      release_date,
    });

    await user.save();
    res.status(201).json(user.myList);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Error adding to watchlist' });
  }
};

// @desc    Remove movie/show from user's Watchlist
// @route   DELETE /api/my-list/:id
// @access  Private
export const removeFromMyList = async (req, res) => {
  try {
    const itemId = Number(req.params.id);

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.myList = user.myList.filter((item) => item.id !== itemId);
    await user.save();

    res.json(user.myList);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Error removing from watchlist' });
  }
};
