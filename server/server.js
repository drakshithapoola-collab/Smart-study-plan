
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const { notFound, errorHandler } = require('./middleware/error');

if (!process.env.MONGODB_URI || !process.env.JWT_SECRET) {
  console.error('Set MONGODB_URI and JWT_SECRET in server/.env');
  process.exit(1);
}

const app = express();

app.use(
  cors({
    origin: (process.env.CLIENT_URL || 'http://localhost:5173').replace(/\/$/, ''),
  })
);

// Allow compressed profile photo uploads
app.use(express.json({ limit: '2mb' }));

app.get('/', (req, res) =>
  res.json({ message: 'Study Planner API is running' })
);

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/sessions', require('./routes/sessionRoutes'));

app.use(notFound);
app.use(errorHandler);

const port = process.env.PORT || 5000;

connectDB()
  .then(() =>
    app.listen(port, () =>
      console.log(`Server running on port ${port}`)
    )
  )
  .catch((err) => {
    console.error('MongoDB connection failed:', err.message);
    process.exit(1);
  });
