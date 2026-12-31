exports.notFound = (req, res, next) => {
  const err = new Error(`Không tìm thấy đường dẫn: ${req.originalUrl}`);
  err.statusCode = 404; next(err);
};
exports.errorHandler = (err, req, res, next) => {
  console.error(err);
  const status = err.statusCode || (err.name === 'ValidationError' ? 400 : err.name === 'CastError' ? 404 : 500);
  if (req.originalUrl.startsWith('/api')) return res.status(status).json({ message: err.message || 'Lỗi máy chủ.' });
  res.status(status).send(`<h1>${status}</h1><p>${err.message}</p><a href="/">Quay lại</a>`);
};
