import express from 'express';
import { getOmdbById, getOmdbByTitle, searchOmdb } from '../controllers/omdbController.js';

const router = express.Router();

router.get('/search', searchOmdb);
router.get('/title', getOmdbByTitle);
router.get('/id', getOmdbById);

export default router;