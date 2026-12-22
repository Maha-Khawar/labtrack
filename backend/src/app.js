const express = require('express');

const app = express();
app.disable('x-powered-by');
app.use(express.json());

app.use('/api', require('./routes/health'));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/equipment', require('./routes/equipment'));
app.use('/api/bookings', require('./routes/bookings'));
app.use('/api/stats', require('./routes/stats'));

app.use((req, res) => res.status(404).json({ error: 'Not found' }));

// PostgreSQL error codes that are caused by the request, not by a bug
const DATABASE_ERRORS = {
  23505: [409, 'An item with this name already exists'],
  23503: [409, 'This item has bookings and cannot be deleted'],
  '22P02': [400, 'Invalid id'],
  22003: [400, 'Number is out of range'],
};

// Express 5 sends errors from async routes here automatically
app.use((err, req, res, next) => {
  if (err.status && err.status < 500) return res.status(err.status).json({ error: 'Invalid request' });
  const known = DATABASE_ERRORS[err.code];
  if (known) return res.status(known[0]).json({ error: known[1] });
  console.error(err);
  return res.status(500).json({ error: 'Something went wrong' });
});

module.exports = app;
