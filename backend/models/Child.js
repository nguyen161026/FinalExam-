const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  fullName: { type: String, required: true, trim: true },
  dateOfBirth: { type: Date, required: true },
  gender: { type: String, enum: ['Nam', 'Nữ', 'Khác'], default: 'Khác' },
  className: { type: String, required: true, trim: true },
  parentIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  notes: { type: String, default: '' },
  active: { type: Boolean, default: true }
}, { timestamps: true });
module.exports = mongoose.model('Child', schema);
