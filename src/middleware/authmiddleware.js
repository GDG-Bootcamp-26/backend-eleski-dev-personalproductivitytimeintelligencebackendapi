const jwt = require('jsonwebtoken');
const User = require('../models/user');

// Protect routes - verifies JWT token
const protect = async (req, res, next) => {
  try {
    let token;

    // 1. Check if Authorization header exists and starts with 'Bearer'
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer')
    ) {
      // Format is: "Bearer <token_here>" -> split by space and take the second item
      token = req.headers.authorization.split(' ')[1];
    }

    // 2. If no token was sent, block access
    if (!token) {
      res.status(401);
      throw new Error('Not authorized, no token provided');
    }

    // 3. Verify the token using your JWT_SECRET
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 4. Find the user from the decoded token's ID and attach to req.user
    req.user = await User.findById(decoded.id);

    if (!req.user) {
      res.status(401);
      throw new Error('Not authorized, user no longer exists');
    }

    // 5. Token is valid! Let the request move on to the controller
    next();
  } catch (error) {
    res.status(401);
    next(new Error('Not authorized, invalid or expired token'));
  }
};

module.exports = { protect };
