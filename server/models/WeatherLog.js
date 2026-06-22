const mongoose = require('mongoose');

const WeatherLogSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  temp: {
    type: Number,
    required: true
  },
  humidity: {
    type: Number,
    required: true
  },
  rainfallForecast: {
    type: String,
    required: true
  },
  windSpeed: {
    type: Number,
    required: true
  },
  alerts: [{
    type: String
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('WeatherLog', WeatherLogSchema);
