require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const CropDataset = require('./models/CropDataset');
const fs = require('fs');
const path = require('path');

const app = express();

// Connect to MongoDB database
connectDB();

// Middlewares
app.use(cors());
app.use(express.json({ limit: '10mb' })); // Support larger base64 file payloads
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health Check Endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date() });
});

// Mount Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/crops', require('./routes/crops'));
app.use('/api/calendar', require('./routes/calendar'));
app.use('/api/weather', require('./routes/weather'));
app.use('/api/diseases', require('./routes/diseases'));
app.use('/api/voice', require('./routes/voice'));
app.use('/api/analytics', require('./routes/analytics'));
app.use('/api/profile', require('./routes/profile'));

// Auto Seeder Function
const autoSeedCrops = async () => {
  try {
    const count = await CropDataset.countDocuments();
    if (count === 0) {
      console.log('Crop database is empty. Seeding crop dataset...');
      const dataPath = path.join(__dirname, 'data', 'crops_dataset.json');
      if (fs.existsSync(dataPath)) {
        const cropsData = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));
        await CropDataset.insertMany(cropsData);
        console.log(`Successfully seeded ${cropsData.length} crops into MongoDB.`);
      } else {
        console.warn(`Dataset JSON file not found at ${dataPath}. Cannot auto-seed.`);
      }
    } else {
      console.log(`Database already seeded with ${count} crops.`);
    }
  } catch (error) {
    console.error('Error during auto-seeding crops:', error.message);
  }
};

// Start Server & Auto Seed
const PORT = process.env.PORT || 5000;
app.listen(PORT, async () => {
  console.log(`KrishiMitra AI Server is running on port ${PORT}`);
  await autoSeedCrops();
});
