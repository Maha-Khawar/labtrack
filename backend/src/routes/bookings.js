const express = require('express');
const db = require('../db');
const { requireAuth, requireAdmin } = require('../middleware/auth');
const { validateBooking } = require('../validation');

const router = express.Router();
router.use(requireAuth);

const SELECT_BOOKINGS = `
  SELECT b.*, e.name AS equipment_name, u.name AS user_name, u.email AS user_email
  FROM bookings b
  JOIN equipment e ON e.id = b.equipment_id
  JOIN users u ON u.id = b.user_id`;

// The logged-in user's own bookings
router.get('/mine', async (req, res) => {
  const { rows } = await db.query(
    `${SELECT_BOOKINGS} WHERE b.user_id = $1 ORDER BY b.created_at DESC, b.id DESC`,
    [req.user.id],
  );
  res.json(rows);
});

// Everyone's bookings (admin only)
router.get('/', requireAdmin, async (req, res) => {
  const { rows } = await db.query(
    `${SELECT_BOOKINGS} ORDER BY (b.status = 'pending') DESC, b.created_at DESC, b.id DESC`,
  );
  res.json(rows);
});

router.post('/', async (req, res) => {
  const error = validateBooking(req.body);
  if (error) return res.status(400).json({ error });
  const { equipment_id, quantity, start_date, end_date, purpose } = req.body;

  const client = await db.connect();
  try {
    await client.query('BEGIN');
    // FOR UPDATE locks the row, so two people cannot book the last unit at once
    const equipment = await client.query(
      `SELECT total_quantity, $2::date < CURRENT_DATE AS in_past
       FROM equipment WHERE id = $1 FOR UPDATE`,
      [equipment_id, start_date],
    );
    if (!equipment.rows.length) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Equipment not found' });
    }
    if (equipment.rows[0].in_past) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Start date cannot be in the past' });
    }

    // Two date ranges overlap when each one starts before the other ends
    const reserved = await client.query(
      `SELECT COALESCE(SUM(quantity), 0)::int AS total FROM bookings
       WHERE equipment_id = $1 AND status IN ('pending', 'approved')
         AND start_date <= $3 AND end_date >= $2`,
      [equipment_id, start_date, end_date],
    );
    const free = equipment.rows[0].total_quantity - reserved.rows[0].total;
    if (quantity > free) {
      await client.query('ROLLBACK');
      return res.status(409).json({
        error: `Only ${Math.max(free, 0)} available for these dates`,
      });
    }

    const { rows } = await client.query(
      `INSERT INTO bookings (user_id, equipment_id, quantity, start_date, end_date, purpose)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [req.user.id, equipment_id, quantity, start_date, end_date, purpose.trim()],
    );
    await client.query('COMMIT');
    return res.status(201).json(rows[0]);
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
  }
});

// A student can cancel their own booking while it is still pending
router.patch('/:id/cancel', async (req, res) => {
  const { rows } = await db.query(
    `UPDATE bookings SET status = 'cancelled'
     WHERE id = $1 AND user_id = $2 AND status = 'pending' RETURNING *`,
    [req.params.id, req.user.id],
  );
  if (!rows.length) return res.status(409).json({ error: 'This booking cannot be cancelled' });
  return res.json(rows[0]);
});

// Allowed admin changes: new status -> the status it must have now
const REQUIRED_STATUS = { approved: 'pending', rejected: 'pending', returned: 'approved' };

router.patch('/:id/status', requireAdmin, async (req, res) => {
  const { status } = req.body || {};
  if (!Object.hasOwn(REQUIRED_STATUS, String(status))) {
    return res.status(400).json({ error: 'Status must be approved, rejected or returned' });
  }
  const { rows } = await db.query(
    'UPDATE bookings SET status = $1 WHERE id = $2 AND status = $3 RETURNING *',
    [status, req.params.id, REQUIRED_STATUS[status]],
  );
  if (!rows.length) {
    return res.status(409).json({ error: `Only ${REQUIRED_STATUS[status]} bookings can be ${status}` });
  }
  return res.json(rows[0]);
});

module.exports = router;
