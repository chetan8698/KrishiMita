const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

// Generate JWT token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'krishimitra_secret_jwt_key_2026_hackathon', {
    expiresIn: '30d'
  });
};

/**
 * @route   POST /api/auth/register
 * @desc    Register a new farmer profile
 * @access  Public
 */
router.post('/register', async (req, res) => {
  try {
    const { name, mobileNumber, password, location, farmSize, soilType, waterSource } = req.body;

    // Check if user already exists
    const userExists = await User.findOne({ mobileNumber });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'Farmer with this mobile number already registered' });
    }

    // Create new user
    const user = await User.create({
      name,
      mobileNumber,
      password,
      location,
      farmSize,
      soilType,
      waterSource
    });

    if (user) {
      res.status(201).json({
        success: true,
        token: generateToken(user._id),
        user: {
          _id: user._id,
          name: user.name,
          mobileNumber: user.mobileNumber,
          location: user.location,
          farmSize: user.farmSize,
          soilType: user.soilType,
          waterSource: user.waterSource
        }
      });
    } else {
      res.status(400).json({ success: false, message: 'Invalid user data provided' });
    }
  } catch (error) {
    console.error('Register Error:', error.message);
    res.status(500).json({ success: false, message: 'Server error during registration' });
  }
});

/**
 * @route   POST /api/auth/login
 * @desc    Authenticate farmer & get token
 * @access  Public
 */
router.post('/login', async (req, res) => {
  try {
    const { mobileNumber, password } = req.body;

    // Find user by mobile number
    const user = await User.findOne({ mobileNumber });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid mobile number or password' });
    }

    // Check password match
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid mobile number or password' });
    }

    res.json({
      success: true,
      token: generateToken(user._id),
      user: {
        _id: user._id,
        name: user.name,
        mobileNumber: user.mobileNumber,
        location: user.location,
        farmSize: user.farmSize,
        soilType: user.soilType,
        waterSource: user.waterSource
      }
    });
  } catch (error) {
    console.error('Login Error:', error.message);
    res.status(500).json({ success: false, message: 'Server error during login' });
  }
});

/**
 * @route   GET /api/auth/me
 * @desc    Get current farmer profile
 * @access  Private
 */
router.get('/me', protect, async (req, res) => {
  try {
    res.json({ success: true, user: req.user });
  } catch (error) {
    console.error('Get Profile Error:', error.message);
    res.status(500).json({ success: false, message: 'Server error fetching profile' });
  }
});

module.exports = router;
