const jwt = require('jsonwebtoken');
exports.signToken = user => jwt.sign(
  { id: user._id, role: user.role, name: user.name },
  process.env.JWT_SECRET || 'development_only_secret_change_me_123456',
  { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
);
