const express = require('express');
const router = express.Router();

// Simple auth status
router.get('/auth/status', (req, res) => {
  res.json({ authenticated: !!req.session.authenticated });
});

// POST /login { username, password }
router.post('/login', (req, res) => {
  const { username, password } = req.body;
  const adminPass = process.env.ADMIN_PASS || 'admin';
  // Basic check — only password is required for this prototype
  if (password && password === adminPass) {
    req.session.authenticated = true;
    req.session.username = username || 'admin';
    return res.json({ ok: true });
  }
  res.status(401).json({ error: 'Invalid credentials' });
});

router.post('/logout', (req, res) => {
  req.session.destroy(err => {
    if (err) return res.status(500).json({ error: 'Failed to logout' });
    res.json({ ok: true });
  });
});

function ensureAuth(req, res, next) {
  if (req.session && req.session.authenticated) return next();
  res.status(401).json({ error: 'Unauthorized' });
}

module.exports = router;
module.exports.ensureAuth = ensureAuth;
