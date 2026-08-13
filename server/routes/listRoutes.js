import express from 'express';
import { getMyList, addToMyList, removeFromMyList } from '../controllers/listController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.route('/')
  .get(getMyList)
  .post(addToMyList);

router.delete('/:id', removeFromMyList);

export default router;
