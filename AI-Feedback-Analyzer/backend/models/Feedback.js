const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  customer: { type: String, required: true, maxlength: 80 },
  product: { type: String, required: true, maxlength: 80 },
  category: { type: String, required: true, maxlength: 80 },
  comment: { type: String, required: true, maxlength: 1000 },
  rating: { type: Number, required: true, min: 1, max: 5 },
  sentiment: { type: String, enum: ['Pending','Positive','Negative','Neutral'], default: 'Pending' }
}, { timestamps: true });
schema.index({ owner: 1, product: 1, category: 1 });
schema.index({ owner: 1, createdAt: -1 });
module.exports = mongoose.model('Feedback', schema);
