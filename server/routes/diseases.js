const express = require('express');
const router = express.Router();
const multer = require('multer');
const DiseaseReport = require('../models/DiseaseReport');
const { protect } = require('../middleware/auth');
const { getDiseaseDiagnosis } = require('../utils/gemini');

// Setup multer in-memory storage (to easily convert files to base64 Data URIs)
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

/**
 * @route   POST /api/diseases/detect
 * @desc    Upload crop leaf photo, perform AI diagnostics, and return disease analysis
 * @access  Private
 */
router.post('/detect', protect, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload an image of the crop leaf' });
    }

    const { cropName } = req.body;
    const fileBuffer = req.file.buffer;
    const mimeType = req.file.mimetype;

    // Convert file buffer to base64 Data URI so it can be saved in DB and rendered directly
    const base64Image = `data:${mimeType};base64,${fileBuffer.toString('base64')}`;

    // Invoke Gemini vision analysis
    const diagnosis = await getDiseaseDiagnosis(fileBuffer, mimeType, cropName);

    // Save report to database
    const report = await DiseaseReport.create({
      userId: req.user._id,
      imagePath: base64Image, // Save complete base64 string so no disk paths are broken
      diseaseName: diagnosis.diseaseName,
      severity: diagnosis.severity,
      cause: diagnosis.cause,
      treatment: diagnosis.treatment,
      prevention: diagnosis.prevention
    });

    res.status(201).json({
      success: true,
      report
    });
  } catch (error) {
    console.error('Disease Detection API Error:', error.message);
    res.status(500).json({ success: false, message: 'Disease diagnostic service failed' });
  }
});

/**
 * @route   GET /api/diseases/history
 * @desc    Get user's disease scan history
 * @access  Private
 */
router.get('/history', protect, async (req, res) => {
  try {
    const history = await DiseaseReport.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, history });
  } catch (error) {
    console.error('Fetch Disease History Error:', error.message);
    res.status(500).json({ success: false, message: 'Failed to fetch disease reports' });
  }
});

module.exports = router;
