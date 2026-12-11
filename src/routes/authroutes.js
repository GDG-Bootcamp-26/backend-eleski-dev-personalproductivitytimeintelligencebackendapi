const express = require('express');
const router = express.Router();
const {
  registerUser,
  loginUser,
  getMe,
} = require('../controllers/authController');
const { protect } = require('../middleware/authmiddleware') 
// Public routes (anyone can access)
router.post('/register', registerUser);
router.post('/login', loginUser);

// Protected route (must pass through 'protect' guard first!)
router.get('/me', protect, getMe);

module.exports = router;
