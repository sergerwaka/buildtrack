import { Router } from 'express';
import rateLimit from 'express-rate-limit';

import * as authController from './auth.controller';
import { authenticate } from '../../middleware/authenticate';
import { authorizeRoles } from '../../middleware/authorize';

const router = Router();

// Stricter limiter on the Google endpoint: an ID token is parsed and verified
// against Google's certs on every call, so this also caps CPU/abuse.
const googleSignInLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many Google sign-in attempts. Please try again later.',
    code: 'RATE_LIMITED',
  },
});

// Public routes
router.post('/register', authenticate, authorizeRoles('SUPER_ADMIN', 'ADMIN'), authController.register);
router.post('/login', authController.login);
router.post('/google', googleSignInLimiter, authController.googleLogin);
router.post('/refresh', authController.refresh);
router.post('/logout', authController.logout);
router.post('/forgot-password', authController.forgotPassword);
router.post('/reset-password', authController.resetPassword);

// Protected routes
router.get('/me', authenticate, authController.me);
router.post('/change-password', authenticate, authController.changePassword);
router.post('/change-email', authenticate, authController.changeEmail);

export default router;
