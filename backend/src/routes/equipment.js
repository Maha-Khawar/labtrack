const express = require('express');
const db = require('../db');
const { requireAuth, requireAdmin } = require('../middleware/auth');
const { validateEquipment } = require('../validation');

const router = express.Router();
router.use(requireAuth);

// List equipment with the number of units free today
router.get('/', async (req, res) => {
  const search = typeof req.query.search === 'string' ? req.query.search : '';
  const category = typeof req.query.category === 'string' ? req.query.category : '';
  const { rows } = await db.query(
    `SELECT e.*,
            GREATEST(e.total_quantity - COALESCE(SUM(b.quantity), 0), 0)::int AS available_today
     FROM equipment e
     LEFT JOIN bookings b
       ON b.equipment_id = e.id
      AND b.status IN ('pending', 'approved')
      AND CURRENT_DATE BETWEEN b.start_date AND b.end_date
     WHERE ($1 = '' OR e.name ILIKE '%' || $1 || '%' OR e.description ILIKE '%' || $1 || '%')
       AND ($2 = '' OR e.category = $2)
     GROUP BY e.id
     ORDER BY e.name`,
    [search, category],
  );
  res.json(rows);
});

router.post('/', requireAdmin, async (req, res) => {
  const error = validateEquipment(req.body);
  if (error) return res.status(400).json({ error });
  const { name, category, description = '', location, total_quantity } = req.body;
  const { rows } = await db.query(
    `INSERT INTO equipment (name, category, description, location, total_quantity)
     VALUES ($1, $2, $3, $4, $5) RETURNING *`,
    [name.trim(), category.trim(), String(description).trim(), location.trim(), total_quantity],
  );
  res.status(201).json(rows[0]);
});

router.put('/:id', requireAdmin, async (req, res) => {
  const error = validateEquipment(req.body);
  if (error) return res.status(400).json({ error });
  const { name, category, description = '', location, total_quantity } = req.body;
  const { rows } = await db.query(
    `UPDATE equipment
     SET name = $1, category = $2, description = $3, location = $4, total_quantity = $5
     WHERE id = $6 RETURNING *`,
    [name.trim(), category.trim(), String(description).trim(), location.trim(), total_quantity,
      req.params.id],
  );
  if (!rows.length) return res.status(404).json({ error: 'Equipment not found' });
  return res.json(rows[0]);
});

router.delete('/:id', requireAdmin, async (req, res) => {
  const { rowCount } = await db.query('DELETE FROM equipment WHERE id = $1', [req.params.id]);
  if (!rowCount) return res.status(404).json({ error: 'Equipment not found' });
  return res.status(204).end();
});

module.exports = router;
