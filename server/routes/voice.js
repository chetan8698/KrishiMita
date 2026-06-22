const express = require('express');
const router = express.Router();
const VoiceChat = require('../models/VoiceChat');
const SelectedCrop = require('../models/SelectedCrop');
const CropDataset = require('../models/CropDataset');
const Recommendation = require('../models/Recommendation');
const { protect } = require('../middleware/auth');
const { getVoiceAdvisory } = require('../utils/gemini');

/**
 * @route   POST /api/voice/chat
 * @desc    Get contextual farming advice via AI Voice assistant (English/Hindi/Marathi)
 * @access  Private
 */
router.post('/chat', protect, async (req, res) => {
  try {
    const { userQuery, language } = req.body;

    if (!userQuery) {
      return res.status(400).json({ success: false, message: 'User query cannot be empty' });
    }

    const activeLanguage = language || 'en'; // default to english

    // 1. Fetch farmer profile details from protect middleware (req.user)
    const profile = req.user;

    // 2. Fetch farmer's selected crop history
    const history = await SelectedCrop.find({ userId: profile._id }).sort({ createdAt: -1 }).limit(3);

    // 3. Fetch full crop dataset to allow AI to select from available crops
    const cropsList = await CropDataset.find();

    // 4. Query AI Voice Assistant helper
    const botResponse = await getVoiceAdvisory(userQuery, activeLanguage, profile, history, cropsList);

    // 5. Save chat log to database
    const chatLog = await VoiceChat.create({
      userId: profile._id,
      userQuery,
      botResponse,
      language: activeLanguage
    });

    res.status(201).json({
      success: true,
      chat: chatLog
    });
  } catch (error) {
    console.error('Voice Assistant API Error:', error.message);
    res.status(500).json({ success: false, message: 'Voice advisory service failed' });
  }
});

/**
 * @route   GET /api/voice/history
 * @desc    Get chat history logs
 * @access  Private
 */
router.get('/history', protect, async (req, res) => {
  try {
    const history = await VoiceChat.find({ userId: req.user._id }).sort({ createdAt: 1 }).limit(50);
    res.json({ success: true, history });
  } catch (error) {
    console.error('Fetch Chat History Error:', error.message);
    res.status(500).json({ success: false, message: 'Failed to fetch chat logs' });
  }
});

module.exports = router;
