require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./db');

const app = express();

const origins = (process.env.CLIENT_ORIGIN || '')
  .split(',')
  .map((o) => o.trim().replace(/\/$/, ''))
  .filter(Boolean);

app.use(cors({ origin: origins.length ? origins : true }));
app.use(express.json({ limit: '100kb' }));

app.get('/', (req, res) => res.json({ ok: true, name: 'Realm of Shadows API' }));

// Make sure the database is connected before any /api route runs.
app.use('/api', async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    console.error('Database connection failed:', err.message);
    res.status(500).json({ message: 'Could not reach the database.' });
  }
});

app.use('/api/auth', require('./routes/auth'));
app.use('/api/characters', require('./routes/characters'));

app.use('/api', (req, res) => res.status(404).json({ message: 'Route not found.' }));

// Central error handler
app.use((err, req, res, next) => {
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map((e) => e.message).join(' ');
    return res.status(400).json({ message });
  }
  if (err.name === 'CastError') {
    return res.status(404).json({ message: 'That character could not be found.' });
  }
  console.error(err);
  res.status(500).json({ message: 'Something went wrong on the server.' });
});

module.exports = app;

// Run a normal server locally. On Vercel the exported app is used instead.
if (require.main === module) {
  const port = process.env.PORT || 5000;
  app.listen(port, () => console.log(`API ready on http://localhost:${port}`));
}
