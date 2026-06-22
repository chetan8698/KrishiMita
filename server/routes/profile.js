const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { protect } = require('../middleware/auth');

/**
 * @route   PUT /api/profile/update
 * @desc    Update farmer farm specifications and profile details
 * @access  Private
 */
router.put('/update', protect, async (req, res) => {
  try {
    const { name, location, farmSize, soilType, waterSource } = req.body;

    // Find the user by ID
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'Farmer profile not found' });
    }

    // Update fields
    if (name) user.name = name;
    if (location) user.location = location;
    if (farmSize) user.farmSize = Number(farmSize);
    if (soilType) user.soilType = soilType;
    if (waterSource) user.waterSource = waterSource;

    const updatedUser = await user.save();

    res.json({
      success: true,
      user: {
        _id: updatedUser._id,
        name: updatedUser.name,
        mobileNumber: updatedUser.mobileNumber,
        location: updatedUser.location,
        farmSize: updatedUser.farmSize,
        soilType: updatedUser.soilType,
        waterSource: updatedUser.waterSource
      }
    });
  } catch (error) {
    console.error('Profile Update Error:', error.message);
    res.status(500).json({ success: false, message: 'Failed to update profile settings' });
  }
});

module.exports = router;
