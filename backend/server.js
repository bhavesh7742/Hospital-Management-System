const express = require('express');
const cors = require('cors');
const path = require('path');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const mockDb = require('./config/mockDb');

// Load environment variables
dotenv.config();

// Initialize app
const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Import routes
const authRoutes = require('./routes/authRoutes');
const doctorRoutes = require('./routes/doctorRoutes');
const appointmentRoutes = require('./routes/appointmentRoutes');
const adminRoutes = require('./routes/adminRoutes');

// Mount routes
app.use('/api/auth', authRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/admin', adminRoutes);

// Health check endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Hospital Management System API is running...',
    database: mockDb.useMock ? 'Mock Fallback Database (In-Memory)' : 'MongoDB Production Database'
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('API Error:', err.message || err);
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal Server Error',
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
});

// PORT configuration
const PORT = process.env.PORT || 5000;

// Start server after attempting DB connection
const startServer = async () => {
  console.log('Connecting to database...');
  const connected = await connectDB();
  
  if (!connected) {
    mockDb.useMock = true;
    console.log('--------------------------------------------------------------');
    console.log('WARNING: Express server running in MOCK FALLBACK DATABASE mode.');
    console.log('Data will be persisted in memory for this server session only.');
    console.log('--------------------------------------------------------------');
  }

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();
