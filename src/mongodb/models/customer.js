const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  fullName: { type: String, required: true, index: true },
  email: { type: String, required: true },
  phone: { type: String },
  birthdate: { type: Date }
}, { timestamps: true });

// unique email per owner
customerSchema.index({ owner: 1, email: 1 }, { unique: true });

module.exports = mongoose.model('Customer', customerSchema);
