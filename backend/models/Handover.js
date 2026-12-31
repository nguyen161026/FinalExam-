const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  childId: { type: mongoose.Schema.Types.ObjectId, ref: 'Child', required: true },
  authorizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'PickupAuthorization', default: null },
  parentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  staffId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  direction: { type: String, enum: ['pickup', 'dropoff'], default: 'pickup' },
  occurredAt: { type: Date, default: Date.now },
  note: { type: String, default: '' },
  parentConfirmedAt: { type: Date, default: null }
}, { timestamps: true });
module.exports = mongoose.model('Handover', schema);
