const mongoose = require('mongoose');

const DiseaseReportSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  imagePath: {
    type: String,
    required: true
  },
  diseaseName: {
    type: String,
    required: true
  },
  severity: {
    type: String,
    required: true,
    enum: ['Low', 'Medium', 'High']
  },
  cause: {
    type: String,
    required: true
  },
  treatment: {
    type: String,
    required: true
  },
  prevention: {
    type: String,
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('DiseaseReport', DiseaseReportSchema);
