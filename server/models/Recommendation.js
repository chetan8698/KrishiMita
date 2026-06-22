const mongoose = require('mongoose');

const RecommendationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  soilType: {
    type: String,
    required: true
  },
  soilPh: {
    type: Number,
    required: true
  },
  soilMoisture: {
    type: Number,
    required: true
  },
  soilTemperature: {
    type: Number,
    required: true
  },
  availableArea: {
    type: Number,
    required: true
  },
  waterSource: {
    type: String,
    required: true
  },
  season: {
    type: String,
    required: true
  },
  lastCrop: {
    type: String,
    default: 'None'
  },
  recommendedCrops: [{
    cropId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CropDataset'
    },
    name: String,
    matchPercentage: Number,
    durationDays: Number,
    expectedYield: Number,
    seedCostPerAcre: Number,
    revenuePerAcre: Number,
    profitPerAcre: Number,
    whyRecommended: String,
    whyNotRecommended: String
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Recommendation', RecommendationSchema);
