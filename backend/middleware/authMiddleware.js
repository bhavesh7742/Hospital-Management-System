const jwt = require('jsonwebtoken');
const User = require('../models/User');
const mockDb = require('../config/mockDb');

const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      // Get token from header
      token = req.headers.authorization.split(' ')[1];

      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret_12345');

      if (mockDb.useMock) {
        // Fetch from mockDb
        const user = mockDb.users.find(u => u._id.toString() === decoded.id);
        if (!user) {
          return res.status(401).json({ success: false, message: 'Not authorized, user not found in mock store' });
        }
        // Exclude password
        const { password, ...userWithoutPassword } = user;
        req.user = userWithoutPassword;
        return next();
      } else {
        // Fetch from MongoDB
        req.user = await User.findById(decoded.id).select('-password');
        if (!req.user) {
          // Check mock db just in case
          const fallbackUser = mockDb.users.find(u => u._id.toString() === decoded.id);
          if (fallbackUser) {
            const { password, ...userWithoutPassword } = fallbackUser;
            req.user = userWithoutPassword;
            return next();
          }
          return res.status(401).json({ success: false, message: 'Not authorized, user not found' });
        }
        return next();
      }
    } catch (error) {
      console.error(error);
      return res.status(401).json({ success: false, message: 'Not authorized, token failed' });
    }
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized, no token provided' });
  }
};

// Grant access to specific roles
const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Role (${req.user ? req.user.role : 'none'}) is not authorized to access this resource`
      });
    }
    next();
  };
};

module.exports = { protect, authorizeRoles };
