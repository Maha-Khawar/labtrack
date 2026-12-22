const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');
const { jwtSecret } = require('../config');
const { requireAuth } = require('../middleware/auth');
const { validateRegistration } = require('../validation');

const router = express.Router();

function sessionFor(row) {
  const user = { id: row.id, name: row.name, email: row.email, role: row.role };
  return { token: jwt.sign(user, jwtSecret, { expiresIn: '8h' }), user };
}

router.post('/register', async (req, res) => {
  const error = validateRegistration(req.body);
  if (error) return res.status(400).json({ error });

  const hash = await bcrypt.hash(req.body.password, 10);
  // New accounts are always students; the role is never taken from the request
  const { rows } = await db.query(
    `INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3)
     ON CONFLICT (email) DO NOTHING
     RETURNING id, name, email, role`,
    [req.body.name.trim(), req.body.email.trim().toLowerCase(), hash],
  );
  if (!rows.length) return res.status(409).json({ error: 'This email is already registered' });
  return res.status(201).json(sessionFor(rows[0]));
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ error: 'Email and password are required' });
  }
  const { rows } = await db.query('SELECT * FROM users WHERE email = $1', [
    email.trim().toLowerCase(),
  ]);
  const valid = rows.length > 0 && (await bcrypt.compare(password, rows[0].password_hash));
  if (!valid) return res.status(401).json({ error: 'Invalid email or password' });
  return res.json(sessionFor(rows[0]));
});

router.get('/me', requireAuth, (req, res) => {
  const { id, name, email, role } = req.user;
  res.json({ id, name, email, role });
});

module.exports = router;
