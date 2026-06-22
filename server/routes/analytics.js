const express = require('express');
const router = express.Router();
const SelectedCrop = require('../models/SelectedCrop');
const SoilRecord = require('../models/SoilRecord');
const Recommendation = require('../models/Recommendation');
const DiseaseReport = require('../models/DiseaseReport');
const { protect } = require('../middleware/auth');

/**
 * @route   GET /api/analytics
 * @desc    Fetch aggregated historical logs and AI crop rotation warnings
 * @access  Private
 */
router.get('/', protect, async (req, res) => {
  try {
    const userId = req.user._id;

    // 1. Fetch crop cultivation history (sorted by date)
    const cropHistory = await SelectedCrop.find({ userId })
      .sort({ sowingDate: -1 })
      .limit(10);

    // 2. Fetch soil health history (pH, moisture, temp trends)
    const soilTrends = await SoilRecord.find({ userId })
      .sort({ recordedAt: 1 }) // Chronological order for charting
      .limit(20);

    // 3. Fetch recommendation logs
    const recommendationLogs = await Recommendation.find({ userId })
      .sort({ createdAt: -1 })
      .limit(5);

    // 4. Fetch disease detection frequency
    const diseaseLogs = await DiseaseReport.find({ userId })
      .sort({ createdAt: -1 })
      .limit(10);

    // 5. Generate AI insights / crop rotation warning
    let rotationWarning = null;
    if (cropHistory.length >= 2) {
      const lastSelected = cropHistory[0].cropName;
      const secondLastSelected = cropHistory[1].cropName;

      if (lastSelected.toLowerCase() === secondLastSelected.toLowerCase()) {
        rotationWarning = `Warning: You have repeatedly selected to grow '${lastSelected}' in consecutive seasons. Repeated cultivation can severely exhaust soil nutrients, leading to pest outbreaks and reduced yields. Consider rotating with legumes like Chickpeas, Groundnut, or Soybean to naturally restore nitrogen levels in your soil.`;
      }
    }

    res.json({
      success: true,
      data: {
        cropHistory,
        soilTrends,
        recommendationLogs,
        diseaseLogs,
        rotationWarning
      }
    });
  } catch (error) {
    console.error('Analytics API Error:', error.message);
    res.status(500).json({ success: false, message: 'Failed to compile historical farm analytics' });
  }
});

module.exports = router;
