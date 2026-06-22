// const express = require('express');
// const router = express.Router();
// const CropDataset = require('../models/CropDataset');
// const Recommendation = require('../models/Recommendation');
// const SoilRecord = require('../models/SoilRecord');
// const { protect } = require('../middleware/auth');
// const { calculateCropScores } = require('../utils/crop_scoring');
// const path = require('path');
// const fs = require('fs');

// /**
//  * @route   POST /api/crops/seed
//  * @desc    Seed crop dataset to MongoDB if empty
//  * @access  Public
//  */
// router.post('/seed', async (req, res) => {
//   try {
//     const count = await CropDataset.countDocuments();
//     if (count > 0) {
//       return res.json({ success: true, message: `Database already has ${count} crops. Seeding skipped.` });
//     }

//     const dataPath = path.join(__dirname, '..', 'data', 'crops_dataset.json');
//     const cropsData = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));

//     await CropDataset.insertMany(cropsData);
//     res.status(201).json({ success: true, message: `${cropsData.length} crops seeded successfully!` });
//   } catch (error) {
//     console.error('Seeding Error:', error.message);
//     res.status(500).json({ success: false, message: 'Failed to seed crops dataset' });
//   }
// });

// /**
//  * @route   GET /api/crops
//  * @desc    Get all crops
//  * @access  Public
//  */
// router.get('/', async (req, res) => {
//   try {
//     const crops = await CropDataset.find();
//     res.json({ success: true, crops });
//   } catch (error) {
//     console.error('Fetch Crops Error:', error.message);
//     res.status(500).json({ success: false, message: 'Failed to fetch crops' });
//   }
// });

// /**
//  * @route   POST /api/crops/recommend
//  * @desc    Get top 5 recommended crops based on soil and weather inputs
//  * @access  Private
//  */
// router.post('/recommend', protect, async (req, res) => {
//   try {
//     const {
//       soilType,
//       soilPh,
//       soilMoisture,
//       soilTemperature,
//       availableArea,
//       waterSource,
//       season,
//       lastCrop
//     } = req.body;

//     // Validate inputs
//     if (!soilType || !soilPh || !soilMoisture || !soilTemperature || !availableArea || !waterSource || !season) {
//       return res.status(400).json({ success: false, message: 'Please provide all required soil and farm parameters' });
//     }

//     // Fetch crop dataset from database
//     const crops = await CropDataset.find();
//     if (crops.length === 0) {
//       // Auto seed if database is empty for convenience
//       const dataPath = path.join(__dirname, '..', 'data', 'crops_dataset.json');
//       const cropsData = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));
//       await CropDataset.insertMany(cropsData);
//     }

//     const allCrops = await CropDataset.find();

//     // Run recommendation algorithm
//     const rankedCrops = calculateCropScores({
//       soilType,
//       soilPh: Number(soilPh),
//       soilMoisture: Number(soilMoisture),
//       soilTemperature: Number(soilTemperature),
//       availableArea: Number(availableArea),
//       waterSource,
//       season,
//       lastCrop
//     }, allCrops);

//     // Filter top 5 crops
//     const top5Crops = rankedCrops.slice(0, 5);

//     // Save recommendation logs to database
//     const recommendation = await Recommendation.create({
//       userId: req.user._id,
//       soilType,
//       soilPh: Number(soilPh),
//       soilMoisture: Number(soilMoisture),
//       soilTemperature: Number(soilTemperature),
//       availableArea: Number(availableArea),
//       waterSource,
//       season,
//       lastCrop,
//       recommendedCrops: top5Crops
//     });

//     // Also log this soil parameters as a SoilRecord
//     await SoilRecord.create({
//       userId: req.user._id,
//       ph: Number(soilPh),
//       moisture: Number(soilMoisture),
//       temperature: Number(soilTemperature)
//     });

//     res.json({
//       success: true,
//       recommendationId: recommendation._id,
//       inputs: {
//         soilType,
//         soilPh,
//         soilMoisture,
//         soilTemperature,
//         availableArea,
//         waterSource,
//         season,
//         lastCrop
//       },
//       crops: top5Crops
//     });
//   } catch (error) {
//     console.error('Recommendation Engine Error:', error.message);
//     res.status(500).json({ success: false, message: 'Recommendation engine failed to process data' });
//   }
// });

// /**
//  * @route   GET /api/crops/:id
//  * @desc    Get crop details by ID
//  * @access  Private
//  */
// router.get('/:id', protect, async (req, res) => {
//   try {
//     const crop = await CropDataset.findById(req.params.id);
//     if (!crop) {
//       return res.status(404).json({ success: false, message: 'Crop not found in dataset' });
//     }
//     res.json({ success: true, crop });
//   } catch (error) {
//     console.error('Fetch Crop Details Error:', error.message);
//     res.status(500).json({ success: false, message: 'Failed to fetch crop details' });
//   }
// });

// module.exports = router;



const express = require('express');
const router = express.Router();
const CropDataset = require('../models/CropDataset');
const Recommendation = require('../models/Recommendation');
const SoilRecord = require('../models/SoilRecord');
const { protect } = require('../middleware/auth');
const { calculateCropScores } = require('../utils/crop_scoring');
const path = require('path');
const fs = require('fs').promises;

/**
 * @route   POST /api/crops/seed
 * @desc    Seed crop dataset to MongoDB if empty
 * @access  Public
 */
router.post('/seed', async (req, res) => {
  try {
    const count = await CropDataset.countDocuments();

    if (count > 0) {
      return res.json({
        success: true,
        message: `Database already has ${count} crops. Seeding skipped.`
      });
    }

    const dataPath = path.join(__dirname, '..', 'data', 'crops_dataset.json');
    const fileData = await fs.readFile(dataPath, 'utf8');
    const cropsData = JSON.parse(fileData);

    await CropDataset.insertMany(cropsData);

    res.status(201).json({
      success: true,
      message: `${cropsData.length} crops seeded successfully!`
    });

  } catch (error) {
    console.error('Seeding Error:', error);

    res.status(500).json({
      success: false,
      message: 'Failed to seed crops dataset'
    });
  }
});


/**
 * @route   GET /api/crops
 * @desc    Get all crops
 * @access  Public
 */
router.get('/', async (req, res) => {
  try {
    const crops = await CropDataset.find();

    res.json({
      success: true,
      crops
    });

  } catch (error) {
    console.error('Fetch Crops Error:', error);

    res.status(500).json({
      success: false,
      message: 'Failed to fetch crops'
    });
  }
});


/**
 * @route   POST /api/crops/recommend
 * @desc    Get top 5 recommended crops based on soil and weather inputs
 * @access  Private
 */
router.post('/recommend', protect, async (req, res) => {
  try {

    const {
      soilType,
      soilPh,
      soilMoisture,
      soilTemperature,
      availableArea,
      waterSource,
      season,
      lastCrop
    } = req.body;

    // Validation
    if (
      soilType == null ||
      soilPh == null ||
      soilMoisture == null ||
      soilTemperature == null ||
      availableArea == null ||
      waterSource == null ||
      season == null
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required soil and farm parameters'
      });
    }

    // Fetch crops
    let allCrops = await CropDataset.find();

    // Auto-seed if database is empty
    if (allCrops.length === 0) {

      const dataPath = path.join(
        __dirname,
        '..',
        'data',
        'crops_dataset.json'
      );

      const fileData = await fs.readFile(dataPath, 'utf8');
      const cropsData = JSON.parse(fileData);

      await CropDataset.insertMany(cropsData);

      allCrops = await CropDataset.find();
    }

    // Run recommendation algorithm
    const rankedCrops = calculateCropScores(
      {
        soilType,
        soilPh: Number(soilPh),
        soilMoisture: Number(soilMoisture),
        soilTemperature: Number(soilTemperature),
        availableArea: Number(availableArea),
        waterSource,
        season,
        lastCrop
      },
      allCrops
    );

    // Top 5 crops
    const top5Crops = rankedCrops.slice(0, 5);

    // Save recommendation
    const recommendation = await Recommendation.create({
      userId: req.user._id,
      soilType,
      soilPh: Number(soilPh),
      soilMoisture: Number(soilMoisture),
      soilTemperature: Number(soilTemperature),
      availableArea: Number(availableArea),
      waterSource,
      season,
      lastCrop,
      recommendedCrops: top5Crops
    });

    // Save soil record
    await SoilRecord.create({
      userId: req.user._id,
      soilType,
      ph: Number(soilPh),
      moisture: Number(soilMoisture),
      temperature: Number(soilTemperature)
    });

    res.json({
      success: true,
      recommendationId: recommendation._id,
      inputs: {
        soilType,
        soilPh,
        soilMoisture,
        soilTemperature,
        availableArea,
        waterSource,
        season,
        lastCrop
      },
      crops: top5Crops
    });

  } catch (error) {

    console.error('Recommendation Engine Error:', error);

    res.status(500).json({
      success: false,
      message: 'Recommendation engine failed to process data'
    });
  }
});


/**
 * @route   GET /api/crops/:id
 * @desc    Get crop details by ID
 * @access  Private
 */
router.get('/:id', protect, async (req, res) => {
  try {

    const crop = await CropDataset.findById(req.params.id);

    if (!crop) {
      return res.status(404).json({
        success: false,
        message: 'Crop not found in dataset'
      });
    }

    res.json({
      success: true,
      crop
    });

  } catch (error) {

    console.error('Fetch Crop Details Error:', error);

    res.status(500).json({
      success: false,
      message: 'Failed to fetch crop details'
    });
  }
});


module.exports = router;