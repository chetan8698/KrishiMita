const express = require('express');
const router = express.Router();
const WeatherLog = require('../models/WeatherLog');
const Notification = require('../models/Notification');
const { protect } = require('../middleware/auth');

/**
 * Helper to generate mock weather based on farmer's location and active season
 */
function generateMockWeather(location) {
  // Simple deterministic generation based on location name length to keep it consistent
  const seed = location ? location.length : 10;
  
  const tempBase = 22 + (seed % 15); // 22°C to 37°C
  const humidity = 40 + (seed * 4 % 50); // 40% to 90%
  const windSpeed = 5 + (seed * 3 % 20); // 5 to 25 km/h
  
  let rainfallForecast = "Clear Skies";
  let alerts = [];
  let irrigationRecommendation = "Standard irrigation schedule applies.";

  if (humidity > 75) {
    rainfallForecast = "Heavy Rain Forecast (80% probability)";
    alerts.push("Heavy Rain Warning: High probability of downpour in the next 24-48 hours. Ensure proper drainage in low-lying fields.");
    irrigationRecommendation = "Heavy rain expected. Delay scheduled irrigations to avoid waterlogging.";
  } else if (tempBase > 35) {
    rainfallForecast = "Dry and Sunny";
    alerts.push("Heatwave Alert: High temperatures expected to exceed 35°C. Water stress probability is high.");
    irrigationRecommendation = "High temperature warning. Apply light irrigation in early morning to prevent soil drying and leaf wilting.";
  } else if (windSpeed > 20) {
    rainfallForecast = "Windy conditions";
    alerts.push("High Wind Alert: Speeds exceeding 20 km/h. Avoid foliar fertilizer spray today to prevent chemical drift.");
    irrigationRecommendation = "Windy day. Ensure tall crops like sugarcane or maize are stabilized.";
  } else {
    rainfallForecast = "Light Showers Forecast (30% probability)";
    irrigationRecommendation = "Keep monitoring soil moisture. Light rain expected, minor irrigation might still be needed.";
  }

  return {
    temp: Math.round(tempBase * 10) / 10,
    humidity,
    rainfallForecast,
    windSpeed: Math.round(windSpeed * 10) / 10,
    alerts,
    irrigationRecommendation
  };
}

/**
 * @route   GET /api/weather
 * @desc    Get current weather report and agricultural alerts based on user location
 * @access  Private
 */
router.get('/', protect, async (req, res) => {
  try {
    const location = req.user.location || "Maharashtra";
    const weatherData = generateMockWeather(location);

    // Save weather log
    await WeatherLog.create({
      userId: req.user._id,
      temp: weatherData.temp,
      humidity: weatherData.humidity,
      rainfallForecast: weatherData.rainfallForecast,
      windSpeed: weatherData.windSpeed,
      alerts: weatherData.alerts
    });

    // Create notifications for alerts if any
    if (weatherData.alerts.length > 0) {
      const existingAlert = await Notification.findOne({
        userId: req.user._id,
        type: 'Weather Alert',
        message: weatherData.alerts[0],
        createdAt: { $gte: new Date(Date.now() - 12 * 60 * 60 * 1000) } // within last 12h
      });

      if (!existingAlert) {
        await Notification.create({
          userId: req.user._id,
          message: weatherData.alerts[0],
          type: 'Weather Alert'
        });
      }
    }

    res.json({
      success: true,
      location,
      current: {
        temp: weatherData.temp,
        humidity: weatherData.humidity,
        rainfallForecast: weatherData.rainfallForecast,
        windSpeed: weatherData.windSpeed
      },
      alerts: weatherData.alerts,
      irrigationRecommendation: weatherData.irrigationRecommendation,
      forecast: [
        { day: 'Tomorrow', temp: weatherData.temp + 1, humidity: weatherData.humidity - 5, condition: weatherData.humidity > 70 ? 'Cloudy' : 'Sunny' },
        { day: 'Day After', temp: weatherData.temp - 1, humidity: weatherData.humidity + 5, condition: weatherData.humidity > 70 ? 'Rainy' : 'Sunny' },
        { day: 'Wednesday', temp: weatherData.temp, humidity: weatherData.humidity, condition: 'Partly Cloudy' },
        { day: 'Thursday', temp: weatherData.temp + 2, humidity: weatherData.humidity - 10, condition: 'Sunny' },
        { day: 'Friday', temp: weatherData.temp - 2, humidity: weatherData.humidity + 10, condition: weatherData.humidity > 60 ? 'Showers' : 'Partly Cloudy' }
      ]
    });
  } catch (error) {
    console.error('Weather Fetch Error:', error.message);
    res.status(500).json({ success: false, message: 'Failed to retrieve weather intelligence' });
  }
});

module.exports = router;
