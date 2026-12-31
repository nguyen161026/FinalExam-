const Child = require('../models/Child');
const PickupAuthorization = require('../models/PickupAuthorization');
const DailyLog = require('../models/DailyLog');
const Handover = require('../models/Handover');
exports.summary = async (req, res) => {
  const childFilter = req.user.role === 'parent' ? { parentIds: req.user._id } : {};
  const children = await Child.find(childFilter).select('_id');
  const ids = children.map(c => c._id);
  const filter = req.user.role === 'parent' ? { childId: { $in: ids } } : {};
  const [childCount, pending, logs, handovers] = await Promise.all([
    Child.countDocuments(childFilter),
    PickupAuthorization.countDocuments({ ...filter, status: 'pending' }),
    DailyLog.countDocuments(filter),
    Handover.countDocuments(filter)
  ]);
  res.json({ stats: { children: childCount, pendingAuthorizations: pending, dailyLogs: logs, handovers } });
};
