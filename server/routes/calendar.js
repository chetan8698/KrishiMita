const express = require('express');
const router = express.Router();
const CropDataset = require('../models/CropDataset');
const SelectedCrop = require('../models/SelectedCrop');
const FarmingCalendar = require('../models/FarmingCalendar');
const Notification = require('../models/Notification');
const { protect } = require('../middleware/auth');

/**
 * @route   POST /api/calendar/select
 * @desc    Select a crop, create active crop cycle & generate farming calendar
 * @access  Private
 */
router.post('/select', protect, async (req, res) => {
  try {
    const { cropId, sowingDate } = req.body;

    if (!cropId || !sowingDate) {
      return res.status(400).json({ success: false, message: 'Please select a crop and provide a sowing date' });
    }

    // 1. Fetch crop details
    const crop = await CropDataset.findById(cropId);
    if (!crop) {
      return res.status(404).json({ success: false, message: 'Crop not found in dataset' });
    }

    const sowing = new Date(sowingDate);
    const harvestDate = new Date(sowing);
    harvestDate.setDate(harvestDate.getDate() + crop.durationDays);

    // 2. Create SelectedCrop record
    const selectedCrop = await SelectedCrop.create({
      userId: req.user._id,
      cropId: crop._id,
      cropName: crop.name,
      sowingDate: sowing,
      expectedHarvestDate: harvestDate
    });

    // 3. Generate Farming Calendar Tasks
    const tasks = [];

    // Task 1: Sowing
    tasks.push({
      userId: req.user._id,
      selectedCropId: selectedCrop._id,
      taskName: `Sow ${crop.name} seeds`,
      taskType: 'Sowing',
      dueDate: sowing,
      notes: `Sow seeds using guidelines: ${crop.seedInfo}. Cost of seed: ₹${crop.seedCostPerAcre} per acre.`
    });

    // Task 2: First Irrigation (Sowing + 7 days)
    const irr1Date = new Date(sowing);
    irr1Date.setDate(irr1Date.getDate() + 7);
    tasks.push({
      userId: req.user._id,
      selectedCropId: selectedCrop._id,
      taskName: `First Irrigation`,
      taskType: 'Irrigation',
      dueDate: irr1Date,
      notes: `Initial irrigation to trigger seed germination. Guidance: ${crop.irrigationGuidance}`
    });

    // Task 3: First Fertilizer Application (based on dataset or Sowing + 15 days)
    const fert1 = crop.fertilizerGuidance[0] || { stage: 'Basal / Early Stage', daysAfterSowing: 15, fertilizerName: 'NPK', dosage: '50 kg/acre' };
    const fert1Date = new Date(sowing);
    fert1Date.setDate(fert1Date.getDate() + (fert1.daysAfterSowing || 15));
    tasks.push({
      userId: req.user._id,
      selectedCropId: selectedCrop._id,
      taskName: `Fertilizer: ${fert1.stage || 'First Stage'}`,
      taskType: 'Fertilizer',
      dueDate: fert1Date,
      notes: `Apply ${fert1.fertilizerName} with dosage: ${fert1.dosage}.`
    });

    // Task 4: Second Irrigation (Sowing + 21 days)
    const irr2Date = new Date(sowing);
    irr2Date.setDate(irr2Date.getDate() + 21);
    tasks.push({
      userId: req.user._id,
      selectedCropId: selectedCrop._id,
      taskName: `Second Irrigation`,
      taskType: 'Irrigation',
      dueDate: irr2Date,
      notes: `Irrigate at vegetative crown stage. Keep soil damp.`
    });

    // Task 5: First Disease Inspection (Sowing + 30 days)
    const inspectDate = new Date(sowing);
    inspectDate.setDate(inspectDate.getDate() + 30);
    tasks.push({
      userId: req.user._id,
      selectedCropId: selectedCrop._id,
      taskName: `Disease & Pest Inspection`,
      taskType: 'Disease Inspection',
      dueDate: inspectDate,
      notes: `Thoroughly inspect crop leaves for symptoms. Take photos and upload to the disease detection portal for scanning if issues arise.`
    });

    // Task 6: Second Fertilizer Application (based on dataset or Sowing + 45 days)
    const fert2 = crop.fertilizerGuidance[1] || { stage: 'Active Tillering/Squaring', daysAfterSowing: 45, fertilizerName: 'Urea', dosage: '40 kg/acre' };
    const fert2Date = new Date(sowing);
    fert2Date.setDate(fert2Date.getDate() + (fert2.daysAfterSowing || 45));
    tasks.push({
      userId: req.user._id,
      selectedCropId: selectedCrop._id,
      taskName: `Fertilizer: ${fert2.stage || 'Second Stage'}`,
      taskType: 'Fertilizer',
      dueDate: fert2Date,
      notes: `Apply ${fert2.fertilizerName} with dosage: ${fert2.dosage}.`
    });

    // Task 7: Third Irrigation (Sowing + 55 days)
    const irr3Date = new Date(sowing);
    irr3Date.setDate(irr3Date.getDate() + 55);
    tasks.push({
      userId: req.user._id,
      selectedCropId: selectedCrop._id,
      taskName: `Third Irrigation`,
      taskType: 'Irrigation',
      dueDate: irr3Date,
      notes: `Irrigate at early flowering/tasseling stage. Water stress at this point severely cuts yield.`
    });

    // Task 8: Harvest
    tasks.push({
      userId: req.user._id,
      selectedCropId: selectedCrop._id,
      taskName: `Harvest ${crop.name}`,
      taskType: 'Harvest',
      dueDate: harvestDate,
      notes: `Harvest the crop. Estimated yield: ${crop.expectedYield} tons/acre. Expected Revenue: ₹${crop.revenuePerAcre} per acre.`
    });

    // Save tasks to db
    const createdTasks = await FarmingCalendar.insertMany(tasks);

    // 4. Generate Pre-filled Notifications/Reminders
    const notifications = createdTasks.map(task => {
      let msg = '';
      if (task.taskType === 'Fertilizer') {
        msg = `Reminder: ${task.taskName} is due tomorrow. Apply recommended dosage.`;
      } else if (task.taskType === 'Irrigation') {
        msg = `Reminder: ${task.taskName} is scheduled in 2 days. Prepare water supply.`;
      } else if (task.taskType === 'Disease Inspection') {
        msg = `Reminder: It is time to run a Disease Inspection on your ${crop.name} crop today.`;
      } else {
        msg = `Upcoming task: ${task.taskName} is scheduled on ${task.dueDate.toLocaleDateString()}.`;
      }

      return {
        userId: req.user._id,
        message: msg,
        type: task.taskType === 'Disease Inspection' ? 'Disease Inspection' : task.taskType,
        dueDate: task.dueDate
      };
    });

    await Notification.insertMany(notifications);

    res.status(201).json({
      success: true,
      selectedCrop,
      calendar: createdTasks
    });
  } catch (error) {
    console.error('Select Crop Calendar Generation Error:', error.message);
    res.status(500).json({ success: false, message: 'Failed to select crop and generate calendar' });
  }
});

/**
 * @route   GET /api/calendar
 * @desc    Get user's active crop calendars and tasks
 * @access  Private
 */
router.get('/', protect, async (req, res) => {
  try {
    const calendar = await FarmingCalendar.find({ userId: req.user._id }).sort({ dueDate: 1 });
    const selectedCrop = await SelectedCrop.findOne({ userId: req.user._id }).sort({ createdAt: -1 });

    res.json({
      success: true,
      selectedCrop,
      calendar
    });
  } catch (error) {
    console.error('Fetch Calendar Error:', error.message);
    res.status(500).json({ success: false, message: 'Failed to fetch farming calendar' });
  }
});

/**
 * @route   PUT /api/calendar/:id
 * @desc    Toggle farming task status (Pending <-> Completed)
 * @access  Private
 */
router.put('/:id', protect, async (req, res) => {
  try {
    const task = await FarmingCalendar.findOne({ _id: req.params.id, userId: req.user._id });
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    task.status = task.status === 'Pending' ? 'Completed' : 'Pending';
    await task.save();

    res.json({ success: true, task });
  } catch (error) {
    console.error('Update Task Error:', error.message);
    res.status(500).json({ success: false, message: 'Failed to update task status' });
  }
});

/**
 * @route   GET /api/calendar/notifications
 * @desc    Get all active reminders/notifications for user
 * @access  Private
 */
router.get('/notifications', protect, async (req, res) => {
  try {
    const notifications = await Notification.find({ userId: req.user._id }).sort({ createdAt: -1 }).limit(10);
    res.json({ success: true, notifications });
  } catch (error) {
    console.error('Fetch Notifications Error:', error.message);
    res.status(500).json({ success: false, message: 'Failed to fetch notifications' });
  }
});

/**
 * @route   PUT /api/calendar/notifications/:id/read
 * @desc    Mark a notification as read
 * @access  Private
 */
router.put('/notifications/:id/read', protect, async (req, res) => {
  try {
    const notification = await Notification.findOne({ _id: req.params.id, userId: req.user._id });
    if (!notification) {
      return res.status(404).json({ success: false, message: 'Notification not found' });
    }
    notification.isRead = true;
    await notification.save();
    res.json({ success: true, notification });
  } catch (error) {
    console.error('Read Notification Error:', error.message);
    res.status(500).json({ success: false, message: 'Failed to update notification status' });
  }
});

module.exports = router;
