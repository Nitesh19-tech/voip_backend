const mongoose = require('mongoose');
const CallLogSchema = new mongoose.Schema({
  caller: String,
  callee: String,
  timestamp: Date,
  duration: Number,
  status: String
});
module.exports = mongoose.model('CallLog', CallLogSchema);