import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { db } from '../db/client.js';
import { requireAuth, signToken, type AuthRequest } from '../middleware/auth.js';

const router = Router();

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

router.post('/login', async (req, res, next) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please provide a valid email and password.' });
      return;
    }

    const email = parsed.data.email.toLowerCase().trim();
    const userRes = await db.execute({
      sql: 'SELECT id, name, email, password_hash, role FROM users WHERE email = ? LIMIT 1',
      args: [email],
    });

    if (userRes.rows.length === 0) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const user = userRes.rows[0];
    const match = await bcrypt.compare(parsed.data.password, String(user.password_hash));
    if (!match) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const payload = {
      userId: Number(user.id),
      email: String(user.email),
      name: String(user.name),
      role: String(user.role),
    };
    const token = signToken(payload);
    res.json({ token, user: payload });
  } catch (err) {
    next(err);
  }
});

router.get('/me', requireAuth, (req: AuthRequest, res) => {
  res.json({ user: req.user });
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(6),
});

router.post('/change-password', requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const parsed = changePasswordSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'New password must be at least 6 characters.' });
      return;
    }
    const userRes = await db.execute({
      sql: 'SELECT id, password_hash FROM users WHERE id = ? LIMIT 1',
      args: [req.user!.userId],
    });
    if (userRes.rows.length === 0) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    const match = await bcrypt.compare(parsed.data.currentPassword, String(userRes.rows[0].password_hash));
    if (!match) {
      res.status(400).json({ error: 'Current password is incorrect.' });
      return;
    }
    const newHash = await bcrypt.hash(parsed.data.newPassword, 10);
    await db.execute({
      sql: 'UPDATE users SET password_hash = ? WHERE id = ?',
      args: [newHash, req.user!.userId],
    });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

export default router;
