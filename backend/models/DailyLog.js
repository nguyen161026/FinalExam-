const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  childId: { type: mongoose.Schema.Types.ObjectId, ref: 'Child', required: true },
  date: { type: Date, default: Date.now },
  meals: { type: String, default: '' },
  nap: { type: String, default: '' },
  activities: { type: String, default: '' },
  health: { type: String, default: 'Bình thường' },
  note: { type: String, default: '' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });
module.exports = mongoose.model('DailyLog', schema);
