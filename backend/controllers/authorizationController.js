const Pickup = require('../models/PickupAuthorization');
const Child = require('../models/Child');
const asyncHandler = require('../utils/asyncHandler');
const ownerFilter = user => user.role === 'parent' ? { parentId: user._id } : {};
exports.list = asyncHandler(async (req, res) => {
  const filter = { ...ownerFilter(req.user) };
  if (req.query.childId) filter.childId = req.query.childId;
  if (req.query.status) filter.status = req.query.status;
  const data = await Pickup.find(filter).populate('childId', 'fullName className').populate('parentId', 'name').sort({ createdAt: -1 });
  res.json({ data });
});
exports.create = asyncHandler(async (req, res) => {
  const child = await Child.findById(req.body.childId);
  if (!child) return res.status(404).json({ message: 'Không tìm thấy trẻ.' });
  if (req.user.role === 'parent' && !child.parentIds.some(id => id.equals(req.user._id))) return res.status(403).json({ message: 'Bạn không quản lý hồ sơ trẻ này.' });
  const data = await Pickup.create({ ...req.body, parentId: req.user.role === 'parent' ? req.user._id : (req.body.parentId || child.parentIds[0]) });
  res.status(201).json({ message: 'Đã gửi đăng ký người đón.', data });
});
exports.get = asyncHandler(async (req, res) => {
  const data = await Pickup.findOne({ _id: req.params.id, ...ownerFilter(req.user) }).populate('childId');
  if (!data) return res.status(404).json({ message: 'Không tìm thấy đăng ký.' });
  res.json({ data });
});
exports.update = asyncHandler(async (req, res) => {
  const filter = { _id: req.params.id, ...ownerFilter(req.user) };
  if (req.user.role === 'parent') filter.status = 'pending';
  const data = await Pickup.findOneAndUpdate(filter, req.body, { new: true, runValidators: true });
  if (!data) return res.status(404).json({ message: 'Không tìm thấy đăng ký hoặc đăng ký không còn được sửa.' });
  res.json({ message: 'Đã cập nhật đăng ký.', data });
});
exports.setStatus = asyncHandler(async (req, res) => {
  if (!['approved', 'rejected'].includes(req.body.status)) return res.status(400).json({ message: 'Trạng thái phải là approved hoặc rejected.' });
  const data = await Pickup.findByIdAndUpdate(req.params.id, { status: req.body.status, reviewedBy: req.user._id, reviewNote: req.body.reviewNote || '' }, { new: true });
  if (!data) return res.status(404).json({ message: 'Không tìm thấy đăng ký.' });
  res.json({ message: 'Đã cập nhật trạng thái duyệt.', data });
});
exports.remove = asyncHandler(async (req, res) => {
  const data = await Pickup.findOneAndDelete({ _id: req.params.id, ...ownerFilter(req.user), ...(req.user.role === 'parent' ? { status: 'pending' } : {}) });
  if (!data) return res.status(404).json({ message: 'Không tìm thấy đăng ký hoặc không thể hủy.' });
  res.json({ message: 'Đã hủy đăng ký.' });
});
