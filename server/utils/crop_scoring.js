// Optimal Temperature ranges for crops
const CROP_TEMP_RANGES = {
  "Rice": { min: 20, max: 38 },
  "Wheat": { min: 10, max: 25 },
  "Cotton": { min: 22, max: 35 },
  "Sugarcane": { min: 20, max: 35 },
  "Maize": { min: 18, max: 32 },
  "Soybean": { min: 18, max: 30 },
  "Potato": { min: 15, max: 22 },
  "Onion": { min: 13, max: 24 },
  "Groundnut": { min: 22, max: 30 },
  "Chickpeas (Gram)": { min: 15, max: 25 }
};

/**
 * Calculates recommendation scores for all crops based on farmer inputs
 * @param {Object} inputs - Farmer input parameters
 * @param {Array} crops - Array of Crop documents from database
 * @returns {Array} List of crops with calculated match details, sorted by match percentage
 */
function calculateCropScores(inputs, crops) {
  const {
    soilType,
    soilPh,
    soilMoisture,
    soilTemperature,
    availableArea,
    waterSource,
    season,
    lastCrop
  } = inputs;

  const results = crops.map(crop => {
    let scoreDetails = {};
    
    // 1. Soil Type Match (15%)
    let soilScore = 0;
    const isSoilSupported = crop.soilTypes.some(
      s => s.toLowerCase() === soilType.toLowerCase()
    );
    if (isSoilSupported) {
      soilScore = 15;
    }
    scoreDetails.soilScore = soilScore;

    // 2. Soil pH Match (15%)
    let phScore = 0;
    if (soilPh >= crop.minPh && soilPh <= crop.maxPh) {
      phScore = 15;
    } else {
      // Linear decay if pH is within 1 unit of limit
      const deviation = Math.min(
        Math.abs(soilPh - crop.minPh),
        Math.abs(soilPh - crop.maxPh)
      );
      if (deviation < 1.0) {
        phScore = Math.round(15 * (1.0 - deviation) * 10) / 10;
      }
    }
    scoreDetails.phScore = phScore;

    // 3. Season Match (15%)
    let seasonScore = 0;
    const isSeasonSupported = crop.seasons.some(
      s => s.toLowerCase() === season.toLowerCase() || s.toLowerCase() === 'year-round'
    );
    if (isSeasonSupported) {
      seasonScore = 15;
    }
    scoreDetails.seasonScore = seasonScore;

    // 4. Last Crop Rotation (15%)
    // High score (15) if crop is different from last crop to encourage crop rotation.
    // Score is 0 if it is the exact same crop.
    let rotationScore = 0;
    if (!lastCrop || lastCrop.trim() === '' || lastCrop.toLowerCase() === 'none') {
      rotationScore = 15; // default full marks if no last crop
    } else if (crop.name.toLowerCase() !== lastCrop.toLowerCase()) {
      rotationScore = 15;
    } else {
      rotationScore = 0; // Same crop, discourage repeated cultivation
    }
    scoreDetails.rotationScore = rotationScore;

    // 5. Soil Moisture Match (10%)
    // Map moisture requirement to percentages
    // High: 60-90%, Medium: 40-70%, Low: 15-45%
    let moistureScore = 0;
    if (crop.waterRequirement === 'High') {
      if (soilMoisture >= 60 && soilMoisture <= 90) moistureScore = 10;
      else {
        const diff = Math.min(Math.abs(soilMoisture - 60), Math.abs(soilMoisture - 90));
        moistureScore = Math.max(0, Math.round((10 - diff * 0.2) * 10) / 10);
      }
    } else if (crop.waterRequirement === 'Medium') {
      if (soilMoisture >= 40 && soilMoisture <= 70) moistureScore = 10;
      else {
        const diff = Math.min(Math.abs(soilMoisture - 40), Math.abs(soilMoisture - 70));
        moistureScore = Math.max(0, Math.round((10 - diff * 0.2) * 10) / 10);
      }
    } else { // Low
      if (soilMoisture >= 15 && soilMoisture <= 45) moistureScore = 10;
      else {
        const diff = Math.min(Math.abs(soilMoisture - 15), Math.abs(soilMoisture - 45));
        moistureScore = Math.max(0, Math.round((10 - diff * 0.2) * 10) / 10);
      }
    }
    scoreDetails.moistureScore = moistureScore;

    // 6. Soil Temperature Match (10%)
    let tempScore = 0;
    const tempRange = CROP_TEMP_RANGES[crop.name] || { min: 15, max: 35 };
    if (soilTemperature >= tempRange.min && soilTemperature <= tempRange.max) {
      tempScore = 10;
    } else {
      const deviation = Math.min(
        Math.abs(soilTemperature - tempRange.min),
        Math.abs(soilTemperature - tempRange.max)
      );
      if (deviation < 5) {
        tempScore = Math.round(10 * (1 - deviation / 5) * 10) / 10;
      }
    }
    scoreDetails.tempScore = tempScore;

    // 7. Water Source Match (10%)
    // Match water availability with requirement
    let waterScore = 0;
    const ws = waterSource.toLowerCase();
    if (ws === 'canal' || ws === 'borewell') {
      waterScore = 10; // Perennial irrigation supports all
    } else if (ws === 'well') {
      if (crop.waterRequirement !== 'High') waterScore = 10;
      else waterScore = 6; // Medium-high risk for heavy water crops
    } else if (ws === 'rainfed') {
      if (crop.waterRequirement === 'Low') waterScore = 10;
      else if (crop.waterRequirement === 'Medium') waterScore = 5;
      else waterScore = 2; // High risk to grow high-water crops solely rainfed
    }
    scoreDetails.waterScore = waterScore;

    // 8. Available Area Match (10%)
    // Larger area is suitable for bulk industrial crops like Sugarcane.
    let areaScore = 10;
    if (crop.name === 'Sugarcane' && availableArea < 1.0) {
      areaScore = 5; // Sugarcane requires larger acreage to be profitable
    }
    scoreDetails.areaScore = areaScore;

    // Total Match Calculation (sum of 8 sub-scores)
    const totalScore = 
      soilScore + 
      phScore + 
      seasonScore + 
      rotationScore + 
      moistureScore + 
      tempScore + 
      waterScore + 
      areaScore;
      
    const matchPercentage = Math.min(100, Math.round(totalScore * 10) / 10);

    // Dynamic guidance updates
    const profitPerAcre = crop.revenuePerAcre - crop.seedCostPerAcre - (availableArea * 1500); // estimate other cultivation costs
    
    return {
      cropId: crop._id,
      name: crop.name,
      nameHindi: crop.nameHindi,
      nameMarathi: crop.nameMarathi,
      matchPercentage,
      durationDays: crop.durationDays,
      expectedYield: crop.expectedYield,
      seedInfo: crop.seedInfo,
      seedCostPerAcre: crop.seedCostPerAcre,
      fertilizerGuidance: crop.fertilizerGuidance,
      irrigationGuidance: crop.irrigationGuidance,
      revenuePerAcre: crop.revenuePerAcre,
      estimatedRevenue: crop.revenuePerAcre * availableArea,
      estimatedProfit: profitPerAcre * availableArea,
      whyRecommended: rotationScore === 0 
        ? `${crop.whyRecommended} (Note: grow with caution due to lack of crop rotation.)`
        : crop.whyRecommended,
      whyNotRecommended: rotationScore === 0
        ? `Repeated cultivation of ${crop.name} can exhaust soil nutrients. Rotate crops to maintain soil biology.`
        : crop.whyNotRecommended,
      scoreDetails
    };
  });

  // Sort by match percentage in descending order
  return results.sort((a, b) => b.matchPercentage - a.matchPercentage);
}

module.exports = { calculateCropScores };
