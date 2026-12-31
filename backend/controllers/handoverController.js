const Handover = require('../models/Handover');
const Child = require('../models/Child');
const Pickup = require('../models/PickupAuthorization');
const asyncHandler = require('../utils/asyncHandler');
exports.list = asyncHandler(async (req, res) => {
  let filter = {};
  if (req.user.role === 'parent') {
    const kids = await Child.find({ parentIds: req.user._id }).select('_id');
    filter.childId = { $in: kids.map(x => x._id) };
  }
  const data = await Handover.find(filter).populate('childId', 'fullName className').populate('staffId', 'name').populate('authorizationId').sort({ occurredAt: -1 });
  res.json({ data });
});
exports.create = asyncHandler(async (req, res) => {
  const child = await Child.findById(req.body.childId);
  if (!child) return res.status(404).json({ message: 'Không tìm thấy trẻ.' });
  let auth = null;
  if (req.body.authorizationId) {
    auth = await Pickup.findOne({ _id: req.body.authorizationId, childId: child._id, status: 'approved' });
    if (!auth) return res.status(400).json({ message: 'Người đón chưa được duyệt hoặc không thuộc trẻ này.' });
  }
  const data = await Handover.create({ ...req.body, staffId: req.user._id, parentId: auth?.parentId || null });
  res.status(201).json({ message: 'Đã ghi nhận bàn giao.', data });
});
exports.get = asyncHandler(async (req, res) => {
  const data = await Handover.findById(req.params.id).populate('childId');
  if (!data) return res.status(404).json({ message: 'Không tìm thấy bàn giao.' });
  if (req.user.role === 'parent' && !data.childId.parentIds.some(id => id.equals(req.user._id))) return res.status(404).json({ message: 'Không tìm thấy bàn giao.' });
  res.json({ data });
});
exports.confirm = asyncHandler(async (req, res) => {
  const data = await Handover.findById(req.params.id).populate('childId');
  if (!data) return res.status(404).json({ message: 'Không tìm thấy bàn giao.' });
  if (!data.childId.parentIds.some(id => id.equals(req.user._id))) return res.status(403).json({ message: 'Bạn không có quyền xác nhận.' });
  data.parentConfirmedAt = new Date();
  await data.save();
  res.json({ message: 'Phụ huynh đã xác nhận bàn giao.', data });
});
