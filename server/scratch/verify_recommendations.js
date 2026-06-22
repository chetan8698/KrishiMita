const { calculateCropScores } = require('C:/Users/Admin/OneDrive/Desktop/krishimitra/server/utils/crop_scoring');

// Mock crops dataset (simulating MongoDB documents)
const mockCrops = [
  {
    _id: "crop1",
    name: "Rice",
    nameHindi: "धान",
    nameMarathi: "भात",
    soilTypes: ["Clayey", "Loamy", "Alluvial"],
    minPh: 5.5,
    maxPh: 6.5,
    seasons: ["Kharif"],
    waterRequirement: "High",
    durationDays: 120,
    expectedYield: 2.5,
    seedInfo: "Basmati",
    seedCostPerAcre: 1500,
    fertilizerGuidance: [],
    irrigationGuidance: "Standing water",
    revenuePerAcre: 65000,
    whyRecommended: "Ideal for wetland",
    whyNotRecommended: "Suffer under drought"
  },
  {
    _id: "crop2",
    name: "Wheat",
    nameHindi: "गेहूँ",
    nameMarathi: "गहू",
    soilTypes: ["Loamy", "Alluvial", "Black"],
    minPh: 6.0,
    maxPh: 7.5,
    seasons: ["Rabi"],
    waterRequirement: "Medium",
    durationDays: 130,
    expectedYield: 2.0,
    seedInfo: "HD-2967",
    seedCostPerAcre: 1800,
    fertilizerGuidance: [],
    irrigationGuidance: "Timely intervals",
    revenuePerAcre: 55000,
    whyRecommended: "Cool winter crops",
    whyNotRecommended: "Sensitive to hot winds"
  },
  {
    _id: "crop3",
    name: "Chickpeas (Gram)",
    nameHindi: "चना",
    nameMarathi: "हरभरा",
    soilTypes: ["Loamy", "Black", "Red"],
    minPh: 6.0,
    maxPh: 7.5,
    seasons: ["Rabi"],
    waterRequirement: "Low",
    durationDays: 110,
    expectedYield: 0.8,
    seedInfo: "Digvijay",
    seedCostPerAcre: 1600,
    fertilizerGuidance: [],
    irrigationGuidance: "Minimal",
    revenuePerAcre: 40000,
    whyRecommended: "Nitrogen fixer",
    whyNotRecommended: "Susceptible to wilt"
  }
];

// Test Case 1: Ideal Rice Conditions
// Season: Kharif, Soil: Clayey, pH: 6.0, Water Source: Canal (Borewell/Canal = 100%), Last Crop: Wheat (Rotation = 100%)
const inputs1 = {
  soilType: 'Clayey',
  soilPh: 6.0,
  soilMoisture: 75, // High range
  soilTemperature: 28, // Optimal Rice (20-38)
  availableArea: 2.0,
  waterSource: 'Canal',
  season: 'Kharif',
  lastCrop: 'Wheat'
};

console.log('--- RUNNING CROP RECOMMENDATION ALGORITHM TEST ---');
const results1 = calculateCropScores(inputs1, mockCrops);
console.log('\nTest Case 1: Ideal Rice Conditions');
console.log('Inputs:', JSON.stringify(inputs1, null, 2));
console.log('Results (ranked):');
results1.forEach((res, i) => {
  console.log(`${i+1}. ${res.name} - Match: ${res.matchPercentage}%`);
  console.log(`   Detailed Scores:`, JSON.stringify(res.scoreDetails));
});

// Test Case 2: Rabi Season, Loamy, pH 6.5, Water Well, Last Crop: Wheat (Discouraging Wheat rotation due to repeat)
const inputs2 = {
  soilType: 'Loamy',
  soilPh: 6.5,
  soilMoisture: 50,
  soilTemperature: 18,
  availableArea: 1.5,
  waterSource: 'Well',
  season: 'Rabi',
  lastCrop: 'Wheat'
};

const results2 = calculateCropScores(inputs2, mockCrops);
console.log('\nTest Case 2: Rabi Season, Loamy Soil, Last Crop Wheat (Crop Rotation Test - repeat Wheat)');
console.log('Inputs:', JSON.stringify(inputs2, null, 2));
console.log('Results (ranked):');
results2.forEach((res, i) => {
  console.log(`${i+1}. ${res.name} - Match: ${res.matchPercentage}%`);
  console.log(`   Detailed Scores:`, JSON.stringify(res.scoreDetails));
});
