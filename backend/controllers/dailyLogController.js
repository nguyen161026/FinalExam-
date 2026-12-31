const Log = require('../models/DailyLog');
const Child = require('../models/Child');
const asyncHandler = require('../utils/asyncHandler');
const childScope = user => user.role === 'parent' ? { parentIds: user._id } : {};
exports.list = asyncHandler(async (req, res) => {
  let filter = {};
  if (req.user.role === 'parent') {
    const kids = await Child.find(childScope(req.user)).select('_id');
    filter.childId = { $in: kids.map(x => x._id) };
  }
  if (req.query.childId) {
    if (req.user.role === 'parent') {
      const allowed = await Child.exists({ _id: req.query.childId, parentIds: req.user._id });
      if (!allowed) return res.status(404).json({ message: 'Không tìm thấy nhật ký.' });
    }
    filter.childId = req.query.childId;
  }
  if (req.query.date) filter.date = { $gte: new Date(req.query.date), $lt: new Date(new Date(req.query.date).getTime() + 86400000) };
  const data = await Log.find(filter).populate('childId', 'fullName className').populate('createdBy', 'name').sort({ date: -1 });
  res.json({ data });
});
exports.create = asyncHandler(async (req, res) => {
  const child = await Child.findById(req.body.childId);
  if (!child) return res.status(404).json({ message: 'Không tìm thấy trẻ.' });
  const data = await Log.create({ ...req.body, createdBy: req.user._id });
  res.status(201).json({ message: 'Đã tạo nhật ký.', data });
});
exports.get = asyncHandler(async (req, res) => {
  const data = await Log.findById(req.params.id).populate('childId');
  if (!data) return res.status(404).json({ message: 'Không tìm thấy nhật ký.' });
  if (req.user.role === 'parent' && !data.childId.parentIds.some(id => id.equals(req.user._id))) return res.status(404).json({ message: 'Không tìm thấy nhật ký.' });
  res.json({ data });
});
exports.update = asyncHandler(async (req, res) => {
  const data = await Log.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!data) return res.status(404).json({ message: 'Không tìm thấy nhật ký.' });
  res.json({ message: 'Đã cập nhật nhật ký.', data });
});
exports.remove = asyncHandler(async (req, res) => {
  const data = await Log.findByIdAndDelete(req.params.id);
  if (!data) return res.status(404).json({ message: 'Không tìm thấy nhật ký.' });
  res.json({ message: 'Đã xóa nhật ký.' });
});
