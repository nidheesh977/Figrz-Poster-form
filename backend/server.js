const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const connectDB = require('./config/db');
const seedDatabase = require('./config/seed');
const submissionRoutes = require('./routes/submission');
const adminRoutes = require('./routes/admin');

const app = express();

// Connect to Database
connectDB().then(() => {
  seedDatabase();
});

// Middleware
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static folder for uploaded logos
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/submissions', submissionRoutes);
app.use('/api/admin', adminRoutes);

// Health check endpoint
app.get('/', (req, res) => {
  res.json({ status: 'ok', message: 'Figrzz Poster Calendar API is running' });
});

// Port settings
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
