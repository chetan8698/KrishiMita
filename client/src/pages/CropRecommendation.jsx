import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../utils/api';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  Sprout, 
  Layers, 
  Droplet, 
  Thermometer, 
  Gauge, 
  Map, 
  Clock, 
  History, 
  Calculator,
  ChevronDown,
  ChevronUp,
  Coins,
  CheckCircle,
  HelpCircle,
  AlertCircle
} from 'lucide-react';

export default function CropRecommendation() {
  const { user } = useAuth();
  const { t, language } = useLanguage();
  const navigate = useNavigate();

  // Form Inputs State (Pre-filled from farmer profile)
  const [soilType, setSoilType] = useState('Loamy');
  const [soilPh, setSoilPh] = useState('6.5');
  const [soilMoisture, setSoilMoisture] = useState('50');
  const [soilTemperature, setSoilTemperature] = useState('28');
  const [availableArea, setAvailableArea] = useState('1.0');
  const [waterSource, setWaterSource] = useState('Borewell');
  const [season, setSeason] = useState('Kharif');
  const [lastCrop, setLastCrop] = useState('None');

  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);
  const [activeExpandedIdx, setActiveExpandedIdx] = useState(null);
  
  // Selection Sowing Date Modal State
  const [selectedCropToCultivate, setSelectedCropToCultivate] = useState(null);
  const [sowingDate, setSowingDate] = useState(new Date().toISOString().split('T')[0]);
  const [showSowingModal, setShowSowingModal] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  // Sync with profile defaults on load
  useEffect(() => {
    if (user) {
      setSoilType(user.soilType || 'Loamy');
      setAvailableArea(String(user.farmSize) || '1.0');
      setWaterSource(user.waterSource || 'Borewell');
      
      // Select appropriate season based on month
      const month = new Date().getMonth(); // 0-11
      if (month >= 5 && month <= 9) { // June - October
        setSeason('Kharif');
      } else if (month >= 10 || month <= 1) { // Nov - Feb
        setSeason('Rabi');
      } else { // March - May
        setSeason('Zaid');
      }
    }
  }, [user]);

  const handleCalculate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResults([]);
    setActiveExpandedIdx(null);

    try {
      const res = await api.crops.recommend({
        soilType,
        soilPh: Number(soilPh),
        soilMoisture: Number(soilMoisture),
        soilTemperature: Number(soilTemperature),
        availableArea: Number(availableArea),
        waterSource,
        season,
        lastCrop
      });

      if (res.success) {
        setResults(res.crops);
      }
    } catch (err) {
      alert('Error calculating crop scores: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectCrop = (crop) => {
    setSelectedCropToCultivate(crop);
    setShowSowingModal(true);
  };

  const confirmCultivation = async () => {
    if (!selectedCropToCultivate || !sowingDate) return;
    setActionLoading(true);
    try {
      const res = await api.calendar.selectCrop(
        selectedCropToCultivate.cropId,
        sowingDate
      );
      if (res.success) {
        setShowSowingModal(false);
        // Redirect to report immediately
        navigate('/report');
      }
    } catch (e) {
      alert('Failed to generate calendar: ' + e.message);
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="p-4 md:p-8 space-y-8 max-w-5xl mx-auto">
      
      <div className="space-y-1">
        <h1 className="text-3xl font-black text-gray-900 dark:text-white font-sans">{t('cropAdvisory')}</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm">
          Enter farm conditions to receive dynamic AI agricultural crop scores out of 100%.
        </p>
      </div>

      {/* Advisory Inputs Form */}
      <form onSubmit={handleCalculate} className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-6 rounded-3xl shadow-sm space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          
          <div>
            <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5 flex items-center">
              <Layers size={14} className="mr-1 text-primary-500" /> {t('soilType')}
            </label>
            <select
              value={soilType}
              onChange={(e) => setSoilType(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 text-sm focus:ring-2 focus:ring-primary-500"
            >
              <option value="Loamy">Loamy</option>
              <option value="Alluvial">Alluvial</option>
              <option value="Clayey">Clayey</option>
              <option value="Sandy">Sandy</option>
              <option value="Black">Black</option>
              <option value="Red">Red</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5 flex items-center">
              <Gauge size={14} className="mr-1 text-primary-500" /> {t('soilPh')}
            </label>
            <input
              type="number"
              step="0.1"
              min="0"
              max="14"
              value={soilPh}
              onChange={(e) => setSoilPh(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 text-sm focus:ring-2 focus:ring-primary-500"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5 flex items-center">
              <Droplet size={14} className="mr-1 text-primary-500" /> {t('soilMoisture')}
            </label>
            <input
              type="number"
              min="0"
              max="100"
              value={soilMoisture}
              onChange={(e) => setSoilMoisture(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 text-sm focus:ring-2 focus:ring-primary-500"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5 flex items-center">
              <Thermometer size={14} className="mr-1 text-primary-500" /> {t('soilTemp')}
            </label>
            <input
              type="number"
              value={soilTemperature}
              onChange={(e) => setSoilTemperature(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 text-sm focus:ring-2 focus:ring-primary-500"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5 flex items-center">
              <Map size={14} className="mr-1 text-primary-500" /> {t('farmSize')}
            </label>
            <input
              type="number"
              step="any"
              min="0"
              value={availableArea}
              onChange={(e) => setAvailableArea(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 text-sm focus:ring-2 focus:ring-primary-500"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5 flex items-center">
              <Droplet size={14} className="mr-1 text-primary-500" /> {t('waterSource')}
            </label>
            <select
              value={waterSource}
              onChange={(e) => setWaterSource(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 text-sm focus:ring-2 focus:ring-primary-500"
            >
              <option value="Borewell">Borewell</option>
              <option value="Canal">Canal</option>
              <option value="Well">Well</option>
              <option value="Rainfed">Rainfed</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5 flex items-center">
              <Clock size={14} className="mr-1 text-primary-500" /> {t('currentSeason')}
            </label>
            <select
              value={season}
              onChange={(e) => setSeason(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 text-sm focus:ring-2 focus:ring-primary-500"
            >
              <option value="Kharif">Kharif</option>
              <option value="Rabi">Rabi</option>
              <option value="Zaid">Zaid</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5 flex items-center">
              <History size={14} className="mr-1 text-primary-500" /> {t('lastCrop')}
            </label>
            <input
              type="text"
              placeholder="e.g. Wheat"
              value={lastCrop}
              onChange={(e) => setLastCrop(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 text-sm focus:ring-2 focus:ring-primary-500"
            />
          </div>

        </div>

        <button
          type="submit"
          disabled={loading}
          className="flex items-center justify-center space-x-2 w-full py-4 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-2xl transition-all duration-200 shadow-md hover:shadow-lg disabled:bg-gray-400"
        >
          <Calculator size={18} />
          <span>{loading ? t('loading') : t('getRecommendations')}</span>
        </button>
      </form>

      {/* Recommendations Results list */}
      {results.length > 0 && (
        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-300">
          <h2 className="text-xl font-extrabold text-gray-800 dark:text-gray-200">{t('top5Crops')}</h2>
          
          <div className="space-y-3">
            {results.map((crop, idx) => {
              const isExpanded = activeExpandedIdx === idx;
              
              // Determine rating color
              let scoreColor = 'text-red-500 bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/30';
              if (crop.matchPercentage >= 80) {
                scoreColor = 'text-green-600 bg-green-50 dark:bg-green-950/20 border border-green-100 dark:border-green-900/30';
              } else if (crop.matchPercentage >= 60) {
                scoreColor = 'text-amber-600 bg-amber-50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/30';
              }

              // Localized Name
              const displayName = language === 'hi' ? crop.nameHindi : language === 'mr' ? crop.nameMarathi : crop.name;

              return (
                <div 
                  key={crop.cropId}
                  className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-3xl shadow-sm overflow-hidden"
                >
                  {/* Header Row */}
                  <div 
                    onClick={() => setActiveExpandedIdx(isExpanded ? null : idx)}
                    className="p-5 flex items-center justify-between cursor-pointer hover:bg-gray-50/50 dark:hover:bg-gray-800/20 transition-all duration-150"
                  >
                    <div className="flex items-center space-x-3">
                      <span className="flex items-center justify-center w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-950/40 text-primary-600 dark:text-primary-400 font-black text-sm">
                        #{idx + 1}
                      </span>
                      <div>
                        <h4 className="text-lg font-extrabold text-gray-900 dark:text-white">{displayName}</h4>
                        <span className="text-xs text-gray-400 dark:text-gray-500">Duration: {crop.durationDays} Days</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-3">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${scoreColor}`}>
                        {crop.matchPercentage}% Match
                      </span>
                      {isExpanded ? <ChevronUp size={20} className="text-gray-400" /> : <ChevronDown size={20} className="text-gray-400" />}
                    </div>
                  </div>

                  {/* Expandable Details Container */}
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: 'auto' }}
                        exit={{ height: 0 }}
                        className="overflow-hidden border-t border-gray-50 dark:border-gray-800/40 bg-gray-50/30 dark:bg-gray-900/40"
                      >
                        <div className="p-6 space-y-6">
                          
                          {/* Financials & Info */}
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                            <div className="p-4 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl">
                              <span className="text-[10px] text-gray-400 block font-bold uppercase">{t('expectedYield')}</span>
                              <span className="text-base font-extrabold text-gray-800 dark:text-gray-200">{crop.expectedYield} Tons/Acre</span>
                            </div>
                            <div className="p-4 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl">
                              <span className="text-[10px] text-gray-400 block font-bold uppercase">{t('seedCost')}</span>
                              <span className="text-base font-extrabold text-gray-800 dark:text-gray-200">₹{crop.seedCostPerAcre} /Acre</span>
                            </div>
                            <div className="p-4 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl">
                              <span className="text-[10px] text-gray-400 block font-bold uppercase">{t('revenueEst')}</span>
                              <span className="text-base font-extrabold text-green-600 dark:text-green-400">₹{crop.estimatedRevenue.toLocaleString()}</span>
                            </div>
                            <div className="p-4 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl">
                              <span className="text-[10px] text-gray-400 block font-bold uppercase">{t('profitEst')}</span>
                              <span className="text-base font-extrabold text-primary-600 dark:text-primary-400">₹{crop.estimatedProfit.toLocaleString()}</span>
                            </div>
                          </div>

                          {/* Advisory Text */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="p-4 bg-green-50/20 dark:bg-green-950/5 border border-green-100/50 dark:border-green-900/20 rounded-2xl text-xs space-y-1">
                              <span className="font-bold text-green-700 dark:text-green-400 flex items-center">
                                <CheckCircle size={14} className="mr-1" /> {t('whyRecommended')}
                              </span>
                              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">{crop.whyRecommended}</p>
                            </div>
                            <div className="p-4 bg-red-50/20 dark:bg-red-950/5 border border-red-100/50 dark:border-red-900/20 rounded-2xl text-xs space-y-1">
                              <span className="font-bold text-red-700 dark:text-red-400 flex items-center">
                                <AlertCircle size={14} className="mr-1" /> Considerations / Risks
                              </span>
                              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">{crop.whyNotRecommended}</p>
                            </div>
                          </div>

                          {/* Seed & Guidance details */}
                          <div className="space-y-3 text-xs">
                            <div>
                              <span className="font-bold text-gray-700 dark:text-gray-300">{t('seedInfo')}:</span>
                              <p className="text-gray-500 dark:text-gray-400 mt-0.5">{crop.seedInfo}</p>
                            </div>
                            <div>
                              <span className="font-bold text-gray-700 dark:text-gray-300">{t('irrigationGuidance')}:</span>
                              <p className="text-gray-500 dark:text-gray-400 mt-0.5">{crop.irrigationGuidance}</p>
                            </div>
                          </div>

                          {/* Select Crop Trigger Button */}
                          <button
                            onClick={() => handleSelectCrop(crop)}
                            className="flex items-center justify-center space-x-2 px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-2xl text-xs shadow-md transition-all duration-200"
                          >
                            <Sprout size={14} />
                            <span>{t('selectThisCrop')}</span>
                          </button>

                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Sowing Date Selection Modal */}
      {showSowingModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-sm px-4">
          <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-3xl p-6 shadow-2xl max-w-md w-full space-y-5 animate-in zoom-in-95 duration-200">
            <div className="space-y-1">
              <h3 className="text-lg font-extrabold text-gray-900 dark:text-white">Confirm Crop Selection</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                You are about to start a new farming cycle for: <span className="font-bold text-primary-600 dark:text-primary-400">{selectedCropToCultivate?.name}</span>
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5">{t('sowingDatePrompt')}</label>
              <input
                type="date"
                value={sowingDate}
                onChange={(e) => setSowingDate(e.target.value)}
                className="form-input"
                required
              />
            </div>

            <div className="flex space-x-2 pt-2">
              <button
                onClick={() => setShowSowingModal(false)}
                className="w-1/2 py-3 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 font-bold rounded-2xl text-xs transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmCultivation}
                disabled={actionLoading}
                className="w-1/2 py-3 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-2xl text-xs transition-colors shadow-md"
              >
                {actionLoading ? 'Scheduling...' : 'Confirm'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
