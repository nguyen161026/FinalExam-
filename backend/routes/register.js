const router = require('express').Router();
const express = require('express');
const bcrypt = require('bcryptjs');
const User = require('../models/User');

const page = (msg = '') => `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Đăng ký | DAYCARE</title>
  <link rel="stylesheet" href="/css/style.css">
</head>
<body>
  <form method="post" action="/register"
        style="max-width:360px;margin:60px auto;display:grid;gap:12px">
    <h2>Đăng ký phụ huynh</h2>
    <p style="color:#b00020">${msg}</p>
    <input name="name" placeholder="Họ tên" required>
    <input name="email" type="email" placeholder="Email" required>
    <input name="password" type="password" placeholder="Mật khẩu (từ 8 ký tự)" minlength="8" required>
    <button type="submit">Đăng ký</button>
    <a href="/login">Đã có tài khoản? Đăng nhập</a>
  </form>
</body>
</html>`;

router.get('/register', (req, res) => res.send(page()));

router.post('/register', express.urlencoded({ extended: false }), async (req, res, next) => {
  try {
    const name = String(req.body.name || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');

    if (!name || !email || password.length < 8) {
      return res.status(400).send(page('Vui lòng nhập đủ thông tin.'));
    }
    if (await User.exists({ email })) {
      return res.status(400).send(page('Email đã được sử dụng.'));
    }

    const passwordHash = await bcrypt.hash(password, 10);
    await User.create({ name, email, passwordHash, role: 'parent' });
    res.redirect('/login');
  } catch (err) {
    next(err);
  }
});

module.exports = router;