const mongoose = require('mongoose');

const CropDatasetSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true
  },
  nameHindi: {
    type: String,
    required: true
  },
  nameMarathi: {
    type: String,
    required: true
  },
  soilTypes: [{
    type: String,
    required: true
  }],
  minPh: {
    type: Number,
    required: true
  },
  maxPh: {
    type: Number,
    required: true
  },
  seasons: [{
    type: String,
    required: true
  }],
  waterRequirement: {
    type: String,
    required: true,
    enum: ['Low', 'Medium', 'High']
  },
  durationDays: {
    type: Number,
    required: true
  },
  expectedYield: {
    type: Number, // in tons per acre
    required: true
  },
  seedInfo: {
    type: String,
    required: true
  },
  seedCostPerAcre: {
    type: Number,
    required: true
  },
  fertilizerGuidance: [{
    stage: String,
    daysAfterSowing: Number,
    fertilizerName: String,
    dosage: String
  }],
  irrigationGuidance: {
    type: String,
    required: true
  },
  revenuePerAcre: {
    type: Number, // in INR
    required: true
  },
  whyRecommended: {
    type: String,
    required: true
  },
  whyNotRecommended: {
    type: String,
    required: true
  }
});

module.exports = mongoose.model('CropDataset', CropDatasetSchema);
