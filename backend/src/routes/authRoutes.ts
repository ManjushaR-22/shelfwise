/**
 * authRoutes.ts
 * Authentication and session routes.
 */

import { Router } from 'express';
import { Database } from '../db/database.js';
import { LibraryEngine, User } from '../services/LibraryEngine.js';

const router = Router();

// Login
router.post('/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password required' });
  }

  const user = Database.queryOne<User & { password: string }>(
    'SELECT * FROM users WHERE email = ?',
    [email.trim().toLowerCase()]
  );

  if (!user || user.password !== password) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  const { password: _, ...safeUser } = user;
  res.json({ user: safeUser, token: `token-${user.id}-${Date.now()}` });
});

// Register student
router.post('/register', (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email, and password required' });
  }

  try {
    const existing = Database.queryOne('SELECT id FROM users WHERE email = ?', [email.trim().toLowerCase()]);
    if (existing) {
      return res.status(400).json({ error: 'Email is already registered' });
    }

    const memberId = `STU-2026-${Math.floor(100 + Math.random() * 900)}`;
    const result = Database.execute(`
      INSERT INTO users (name, email, password, role, member_id, borrow_limit)
      VALUES (?, ?, ?, 'student', ?, 3)
    `, [name.trim(), email.trim().toLowerCase(), password, memberId]);

    const newUser: User = {
      id: Number(result.lastInsertRowid),
      name: name.trim(),
      email: email.trim().toLowerCase(),
      role: 'student',
      member_id: memberId,
      borrow_limit: 3,
    };

    LibraryEngine.getInstance().refreshAll();

    res.status(201).json({ user: newUser, token: `token-${newUser.id}-${Date.now()}` });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Registration failed' });
  }
});

// Quick switch between demo accounts (great for academic demo presentation!)
router.get('/demo-accounts', (req, res) => {
  const accounts = Database.queryAll<User>(
    'SELECT id, name, email, role, member_id, borrow_limit FROM users ORDER BY role ASC, id ASC'
  );
  res.json(accounts);
});

export default router;
