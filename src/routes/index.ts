import { Router } from 'express';
import notes from './notes';
import auth from './auth';
import { verifyJwt } from '../middleware/jwtAuth';

const router = Router();

// Auth routes (no JWT required)
router.use('/auth', auth);

// Protected routes (JWT required)
router.use('/notes', verifyJwt, notes);

export default router;
