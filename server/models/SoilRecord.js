const mongoose = require('mongoose');

const SoilRecordSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  ph: {
    type: Number,
    required: true
  },
  moisture: {
    type: Number, // percentage
    required: true
  },
  temperature: {
    type: Number, // in Celsius
    required: true
  },
  recordedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('SoilRecord', SoilRecordSchema);
