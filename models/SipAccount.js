const mongoose = require('mongoose');

const SipAccountSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    trim: true,
    unique: true // prevent duplicates
  },
  password: {
    type: String,
    required: true,
    trim: true
  },
  callerId: {
    type: String,
    required: true,
    trim: true
  },
  domain: {
    type: String,
    trim: true,
    default: '' // optional for now
  },
  status: {
    type: String,
    enum: ['active', 'disabled'],
    default: 'active'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('SipAccount', SipAccountSchema);