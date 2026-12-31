const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  childId: { type: mongoose.Schema.Types.ObjectId, ref: 'Child', required: true },
  parentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  fullName: { type: String, required: true, trim: true },
  relationship: { type: String, required: true, trim: true },
  phone: { type: String, required: true, trim: true },
  idReference: { type: String, default: '' },
  status: { type: String, enum: ['pending', 'approved', 'rejected', 'revoked'], default: 'pending' },
  validFrom: { type: Date, default: Date.now },
  validTo: { type: Date, default: null },
  reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  reviewNote: { type: String, default: '' }
}, { timestamps: true });
module.exports = mongoose.model('PickupAuthorization', schema);
