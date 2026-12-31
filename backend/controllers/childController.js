const Child = require('../models/Child');
const asyncHandler = require('../utils/asyncHandler');
const visible = (user) => user.role === 'parent' ? { parentIds: user._id } : {};
exports.list = asyncHandler(async (req, res) => {
  const q = {};
  if (req.user.role === 'parent') q.parentIds = req.user._id;
  if (req.query.className) q.className = req.query.className;
  if (req.query.q) q.fullName = { $regex: req.query.q, $options: 'i' };
  const data = await Child.find(q).populate('parentIds', 'name email').sort({ fullName: 1 });
  res.json({ data });
});
exports.create = asyncHandler(async (req, res) => {
  const data = await Child.create(req.body);
  if (req.body.parentIds?.length) await require('../models/User').updateMany({ _id: { $in: req.body.parentIds } }, { $addToSet: { children: data._id } });
  res.status(201).json({ message: 'Đã tạo hồ sơ trẻ.', data });
});
exports.get = asyncHandler(async (req, res) => {
  const data = await Child.findOne({ _id: req.params.id, ...visible(req.user) }).populate('parentIds', 'name email');
  if (!data) return res.status(404).json({ message: 'Không tìm thấy hồ sơ trẻ.' });
  res.json({ data });
});
exports.update = asyncHandler(async (req, res) => {
  const data = await Child.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!data) return res.status(404).json({ message: 'Không tìm thấy hồ sơ trẻ.' });
  res.json({ message: 'Đã cập nhật hồ sơ.', data });
});
exports.remove = asyncHandler(async (req, res) => {
  const data = await Child.findByIdAndDelete(req.params.id);
  if (!data) return res.status(404).json({ message: 'Không tìm thấy hồ sơ trẻ.' });
  res.json({ message: 'Đã xóa hồ sơ trẻ.' });
});
