import { Router, Response } from 'express';
import { z } from 'zod';
import { AuthService } from '../services/AuthService';
import { auth, AuthRequest } from '../middleware/auth';
import { validate } from '../middleware/validation';

const router = Router();

const registerSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100, 'Name too long'),
  email: z.string().email('Invalid email').max(254, 'Email too long'),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password too long')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
});

const loginSchema = z.object({
  email: z.string().email('Invalid email').max(254),
  password: z.string().min(1, 'Password is required').max(128),
});

const updateProfileSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  email: z.string().email().max(254).optional(),
});

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: false, // Set to true in production with HTTPS
  sameSite: 'lax' as const,
  path: '/',
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
};

function setTokenCookie(res: Response, token: string) {
  res.setHeader('Set-Cookie', `auth_token=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${7 * 24 * 60 * 60}`);
}

function clearTokenCookie(res: Response) {
  res.setHeader('Set-Cookie', 'auth_token=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0');
}

router.post('/register', validate(registerSchema), async (req, res) => {
  const { name, email, password } = req.body;
  const result = await AuthService.register(name, email, password);
  setTokenCookie(res, result.token);
  res.status(201).json({ success: true, data: result });
});

router.post('/login', validate(loginSchema), async (req, res) => {
  const { email, password } = req.body;
  const result = await AuthService.login(email, password);
  setTokenCookie(res, result.token);
  res.json({ success: true, data: result });
});

router.post('/logout', (_req, res) => {
  clearTokenCookie(res);
  res.json({ success: true, message: 'Logged out' });
});

router.get('/me', auth, async (req: AuthRequest, res) => {
  const user = await AuthService.getProfile(req.user!.id);
  res.json({ success: true, data: user });
});

router.put('/profile', auth, validate(updateProfileSchema), async (req: AuthRequest, res) => {
  const user = await AuthService.updateProfile(req.user!.id, req.body);
  res.json({ success: true, data: user });
});

export default router;
