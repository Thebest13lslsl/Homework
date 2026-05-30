import { Router } from 'express';
import {
  googleOAuthCallback,
  login,
  register,
  refreshToken,
  logout,
  getCurrentUser,
  updateProfile,
  getOAuthUrl,
} from '../controllers/auth.controller';
import { authMiddleware } from '../middleware/auth';

const router = Router();

// Public routes
router.get('/oauth-url', getOAuthUrl);
router.get('/google/callback', googleOAuthCallback);
router.post('/login', login);
router.post('/register', register);
router.post('/refresh', refreshToken);

// Protected routes
router.post('/logout', authMiddleware, logout);
router.get('/me', authMiddleware, getCurrentUser);
router.patch('/profile', authMiddleware, updateProfile);

export default router;
