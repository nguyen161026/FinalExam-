const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { signToken } = require('../utils/token');
exports.login = async (req, res) => {
  const email = String(req.body.email || '').toLowerCase().trim();
  const password = String(req.body.password || '');
  const user = await User.findOne({ email });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) return res.status(401).json({ message: 'Email hoặc mật khẩu không đúng.' });
  res.json({ message: 'Đăng nhập thành công.', token: signToken(user), user: { id: user._id, name: user.name, email: user.email, role: user.role } });
};
exports.me = async (req, res) => res.json({ user: req.user });
