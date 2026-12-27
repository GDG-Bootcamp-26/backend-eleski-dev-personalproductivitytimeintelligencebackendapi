const express = require('express');
const dotenv = require('dotenv');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const morgan = require('morgan');
const connectDB = require('./src/config/db');
const authRoutes = require('./src/routes/authroutes');
const taskRoutes = require('./src/routes/taskroutes');
const activityRoutes = require('./src/routes/activityroutes');
const analyticsRoutes = require('./src/routes/analyticsroutes');
const { notFound, errorHandler } = require('./src/middleware/errorhandler');

// 1. Load environment variables
dotenv.config();

// 2. Connect to MongoDB
connectDB();

const app = express();

// 3. Security & built-in middleware
app.use(helmet()); // Set secure HTTP headers
app.use(cors()); // Enable Cross-Origin Resource Sharing
app.use(express.json({ limit: '10kb' })); // Parse JSON bodies with payload limit
app.use(express.urlencoded({ extended: false })); // Parse URL-encoded data

if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev')); // Log HTTP requests in terminal
}

// Rate limiters
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per window
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again after 15 minutes.',
  },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 15, // Stricter limit for login/register attempts
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication attempts, please try again after 15 minutes.',
  },
});

app.use('/api', apiLimiter);
app.use('/api/auth', authLimiter);

// 4. Health-check route & API routes
app.get('/', (req, res) => {
  res.status(200).json({ success: true, message: 'API is running...' });
});
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/activities', activityRoutes);
app.use('/api/analytics', analyticsRoutes);

// 5. Error handling middleware 
app.use(notFound);
app.use(errorHandler);

// 6. To start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});
