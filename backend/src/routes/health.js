const os = require('os');
const express = require('express');
const db = require('../db');

const router = express.Router();

// Liveness: is the process running?
router.get('/live', (req, res) => res.json({ status: 'ok' }));

// Readiness: can this server reach the database?
// "server" is the container or pod name, which shows who answered.
router.get('/health', async (req, res) => {
  try {
    await db.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected', server: os.hostname() });
  } catch (err) {
    console.error('Health check failed:', err.message);
    res.status(503).json({ status: 'error', database: 'disconnected', server: os.hostname() });
  }
});

module.exports = router;
