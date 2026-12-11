const express = require('express');
const dotenv = require('dotenv');
const morgan = require('morgan');
const connectDB = require('./src/config/db');
const authRoutes = require('./src/routes/authroutes');
const taskRoutes = require('./src/routes/taskroutes');
const activityRoutes = require('./src/routes/activityroutes');
const { notFound, errorHandler } = require('./src/middleware/errorhandler');

// 1. Load environment variables
dotenv.config();

// 2. Connect to MongoDB
connectDB();

const app = express();

// 3. Built-in & third-party middleware
app.use(express.json()); // Parse JSON bodies
app.use(express.urlencoded({ extended: false })); // Parse URL-encoded data

if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev')); // Log HTTP requests in terminal
}

// 4. Health-check route
app.get('/', (req, res) => {
  res.status(200).json({ success: true, message: 'API is running...' });
});
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/activities', activityRoutes);

// 5. Error handling middleware (Must be after routes)
app.use(notFound);
app.use(errorHandler);

// 6. Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});
