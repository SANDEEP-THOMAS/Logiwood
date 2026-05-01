const express = require('express');
const cors = require('cors');
require('dotenv').config();
const connectDB = require('./config/db')

const authRoutes = require('./routes/authRoutes');

const app = express();

connectDB();

// Middleware
app.use(cors());
app.use(express.json()); // Parses incoming JSON requests
app.use(express.urlencoded({ extended: true }));

// Basic Health Check Route
app.get('/', (req, res) => {
    res.send('Timber B2B API is running smoothly.');
});

// We will plug in the log routes here later
// app.use('/api/logs', require('./routes/logRoutes'));

// Mount the Log routes
app.use('/api/logs', require('./routes/logRoutes'));
app.use('/api/auth', authRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});