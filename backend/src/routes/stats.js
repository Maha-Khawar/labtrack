const express = require('express');
const db = require('../db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// Dashboard numbers: admins see all bookings, students see their own
router.get('/', requireAuth, async (req, res) => {
  const userId = req.user.role === 'admin' ? null : req.user.id;
  const { rows } = await db.query(
    `SELECT
       (SELECT COUNT(*) FROM equipment)::int AS equipment_types,
       (SELECT COALESCE(SUM(total_quantity), 0) FROM equipment)::int AS total_units,
       COUNT(*) FILTER (WHERE status = 'pending')::int AS pending,
       COUNT(*) FILTER (WHERE status = 'approved')::int AS approved
     FROM bookings
     WHERE $1::int IS NULL OR user_id = $1`,
    [userId],
  );
  res.json(rows[0]);
});

module.exports = router;
