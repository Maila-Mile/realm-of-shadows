const express = require('express');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const requireAdmin = require('../middleware/auth');

const router = express.Router();

// Compare two strings without leaking timing information.
function safeEqual(a, b) {
  const ha = crypto.createHash('sha256').update(String(a)).digest();
  const hb = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
}

router.post('/login', (req, res) => {
  const { ADMIN_USERNAME, ADMIN_PASSWORD, JWT_SECRET } = process.env;
  if (!ADMIN_USERNAME || !ADMIN_PASSWORD || !JWT_SECRET) {
    return res.status(500).json({ message: 'Admin login is not configured on the server.' });
  }

  const { username = '', password = '' } = req.body || {};
  const okUser = safeEqual(username, ADMIN_USERNAME);
  const okPass = safeEqual(password, ADMIN_PASSWORD);

  if (!(okUser && okPass)) {
    return res.status(401).json({ message: 'Wrong username or password.' });
  }

  const token = jwt.sign({ role: 'admin' }, JWT_SECRET, { expiresIn: '8h' });
  res.json({ token });
});

// Lets the client check that a stored token is still valid.
router.get('/me', requireAdmin, (req, res) => res.json({ ok: true }));

module.exports = router;
