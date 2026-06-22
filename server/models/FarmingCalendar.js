const mongoose = require('mongoose');

const FarmingCalendarSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  selectedCropId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'SelectedCrop',
    required: true
  },
  taskName: {
    type: String,
    required: true
  },
  taskType: {
    type: String,
    required: true,
    enum: ['Sowing', 'Fertilizer', 'Irrigation', 'Disease Inspection', 'Harvest']
  },
  dueDate: {
    type: Date,
    required: true
  },
  status: {
    type: String,
    required: true,
    enum: ['Pending', 'Completed'],
    default: 'Pending'
  },
  notes: {
    type: String,
    default: ''
  }
});

module.exports = mongoose.model('FarmingCalendar', FarmingCalendarSchema);
