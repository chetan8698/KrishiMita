import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../utils/api';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  Sprout, 
  MapPin, 
  SunDim, 
  Layers, 
  CheckSquare, 
  AlertTriangle, 
  ArrowRight,
  TrendingUp,
  Camera,
  Mic,
  CalendarDays,
  Droplet
} from 'lucide-react';

export default function Dashboard() {
  const { user } = useAuth();
  const { t } = useLanguage();
  
  const [selectedCrop, setSelectedCrop] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const [rotationWarning, setRotationWarning] = useState(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        // Fetch crop & calendar
        const calRes = await api.calendar.get();
        if (calRes.success) {
          setSelectedCrop(calRes.selectedCrop);
          setTasks(calRes.calendar || []);
        }
        
        // Fetch weather
        const weatherRes = await api.weather.getReport();
        if (weatherRes.success) {
          setWeather(weatherRes);
        }

        // Fetch rotation warning
        const analyticsRes = await api.analytics.getDashboard();
        if (analyticsRes.success) {
          setRotationWarning(analyticsRes.data.rotationWarning);
        }
      } catch (err) {
        console.warn('Dashboard fetch error:', err.message);
      } finally {
        setLoading(false);
      }
    };
    
    fetchDashboardData();
  }, []);

  const handleToggleTask = async (taskId) => {
    try {
      const res = await api.calendar.toggleTask(taskId);
      if (res.success) {
        setTasks(tasks.map(t => t._id === taskId ? res.task : t));
      }
    } catch (e) {
      console.error(e);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-gray-500 dark:text-gray-400 font-semibold">{t('loading')}</span>
        </div>
      </div>
    );
  }

  // Get next pending task
  const nextTask = tasks
    .filter(t => t.status === 'Pending')
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))[0];

  // Calculate crop cultivation progress
  let progressPercentage = 0;
  let daysRemaining = 0;
  if (selectedCrop) {
    const sow = new Date(selectedCrop.sowingDate);
    const harv = new Date(selectedCrop.expectedHarvestDate);
    const now = new Date();
    
    const totalDuration = harv - sow;
    const elapsed = now - sow;
    
    if (elapsed > 0) {
      progressPercentage = Math.min(100, Math.round((elapsed / totalDuration) * 100));
    }
    daysRemaining = Math.max(0, Math.round((harv - now) / (1000 * 60 * 60 * 24)));
  }

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-6xl mx-auto">
      
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between bg-gradient-to-r from-primary-600 to-primary-800 dark:from-primary-900 dark:to-primary-950/80 p-6 md:p-8 rounded-3xl text-white shadow-lg glow-green relative overflow-hidden">
        <div className="absolute right-0 bottom-0 opacity-10 transform translate-x-10 translate-y-10">
          <Sprout size={240} />
        </div>
        <div className="z-10 space-y-2">
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
            {t('welcome')}, {user?.name || 'Farmer'}!
          </h1>
          <p className="text-primary-100/90 text-sm flex items-center">
            <MapPin size={14} className="mr-1" />
            {user?.location || 'India'} • {new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <div className="mt-4 md:mt-0 z-10 flex space-x-2">
          <span className="bg-primary-500/40 border border-primary-400/30 px-4 py-2 rounded-2xl text-xs font-bold backdrop-blur-sm">
            {user?.farmSize} Acres
          </span>
          <span className="bg-amber-500/40 border border-amber-400/30 px-4 py-2 rounded-2xl text-xs font-bold backdrop-blur-sm">
            {user?.waterSource}
          </span>
        </div>
      </div>

      {/* Crop Rotation Warning Banner */}
      {rotationWarning && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-start space-x-3 p-5 rounded-3xl bg-amber-50 dark:bg-amber-950/20 text-amber-800 dark:text-amber-300 border border-amber-200/50 dark:border-amber-900/30 shadow-sm"
        >
          <AlertTriangle size={24} className="shrink-0 text-amber-500 mt-0.5" />
          <div className="space-y-1">
            <h4 className="font-bold text-sm">{t('insightRotationWarning')}</h4>
            <p className="text-xs leading-relaxed">{rotationWarning}</p>
          </div>
        </motion.div>
      )}

      {/* Primary Widgets Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Crop Progress & Next Task */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Card: Active Crop Progress */}
          <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-6 rounded-3xl shadow-sm space-y-5">
            <div className="flex justify-between items-center">
              <h3 className="font-extrabold text-gray-800 dark:text-gray-200 text-sm flex items-center space-x-2">
                <Sprout className="text-primary-500" size={18} />
                <span>{t('activeCrop')}</span>
              </h3>
              {selectedCrop && (
                <Link to="/report" className="text-xs text-primary-600 dark:text-primary-400 font-bold hover:underline flex items-center">
                  <span>{t('cropReport')}</span>
                  <ArrowRight size={12} className="ml-1" />
                </Link>
              )}
            </div>

            {selectedCrop ? (
              <div className="space-y-4">
                <div className="flex justify-between items-end">
                  <div>
                    <h4 className="text-2xl font-black text-gray-900 dark:text-white">{selectedCrop.cropName}</h4>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      Sown on: {new Date(selectedCrop.sowingDate).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-3xl font-extrabold text-primary-600 dark:text-primary-400">{progressPercentage}%</span>
                    <p className="text-[10px] text-gray-500 dark:text-gray-400">Harvest in {daysRemaining} days</p>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="w-full bg-gray-100 dark:bg-gray-800 h-3.5 rounded-full overflow-hidden">
                  <div 
                    className="bg-gradient-to-r from-primary-400 to-primary-600 h-full rounded-full transition-all duration-500"
                    style={{ width: `${progressPercentage}%` }}
                  />
                </div>
              </div>
            ) : (
              <div className="py-6 text-center space-y-3">
                <p className="text-gray-500 dark:text-gray-400 text-sm">{t('noActiveCrop')}</p>
                <Link 
                  to="/recommend" 
                  className="inline-flex items-center space-x-2 px-5 py-2.5 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-2xl text-xs transition-all duration-200"
                >
                  <span>{t('runRecommendation')}</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            )}
          </div>

          {/* Card: Next Pending Task */}
          <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-6 rounded-3xl shadow-sm space-y-4">
            <h3 className="font-extrabold text-gray-800 dark:text-gray-200 text-sm flex items-center space-x-2">
              <CheckSquare className="text-primary-500" size={18} />
              <span>{t('pendingTasks')}</span>
            </h3>

            {nextTask ? (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-2xl bg-gray-50 dark:bg-gray-800/40 border border-gray-100 dark:border-gray-800/80 gap-4">
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider
                      ${nextTask.taskType === 'Irrigation' ? 'bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300' : ''}
                      ${nextTask.taskType === 'Fertilizer' ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300' : ''}
                      ${nextTask.taskType === 'Disease Inspection' ? 'bg-purple-100 text-purple-700 dark:bg-purple-950/40 dark:text-purple-300' : ''}
                      ${nextTask.taskType === 'Sowing' || nextTask.taskType === 'Harvest' ? 'bg-green-100 text-green-700 dark:bg-green-950/40 dark:text-green-300' : ''}
                    `}>
                      {nextTask.taskType}
                    </span>
                    <span className="text-[10px] font-bold text-red-500">
                      Due: {new Date(nextTask.dueDate).toLocaleDateString()}
                    </span>
                  </div>
                  <h4 className="font-extrabold text-gray-900 dark:text-white text-base">{nextTask.taskName}</h4>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{nextTask.notes}</p>
                </div>
                
                <button
                  onClick={() => handleToggleTask(nextTask._id)}
                  className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-xl text-xs shrink-0 shadow-sm"
                >
                  Mark Complete
                </button>
              </div>
            ) : (
              <p className="text-center text-gray-500 dark:text-gray-400 text-xs py-4">No tasks pending for this crop cycle.</p>
            )}
          </div>

        </div>

        {/* Right Column: Weather Intelligence Widget */}
        <div className="space-y-6">
          
          {/* Weather Widget */}
          {weather && (
            <div className={`bg-white dark:bg-gray-900 border p-6 rounded-3xl shadow-sm space-y-5 transition-all duration-300
              ${weather.alerts.length > 0 ? 'border-amber-300 dark:border-amber-800 glow-amber' : 'border-gray-100 dark:border-gray-800'}
            `}>
              <div className="flex justify-between items-center">
                <h3 className="font-extrabold text-gray-800 dark:text-gray-200 text-sm flex items-center space-x-2">
                  <SunDim className="text-amber-500" size={18} />
                  <span>{t('weatherAdvisory')}</span>
                </h3>
                <Link to="/weather" className="text-xs text-primary-600 dark:text-primary-400 font-bold hover:underline">
                  View Forecast
                </Link>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <span className="text-4xl font-black text-gray-900 dark:text-white">{weather.current.temp}°C</span>
                  <p className="text-xs font-bold text-gray-500 dark:text-gray-400 mt-1 capitalize">
                    {weather.current.rainfallForecast}
                  </p>
                </div>
                <div className="text-right space-y-0.5 text-xs text-gray-500 dark:text-gray-400">
                  <p>Humidity: <span className="font-bold text-gray-800 dark:text-gray-200">{weather.current.humidity}%</span></p>
                  <p>Wind: <span className="font-bold text-gray-800 dark:text-gray-200">{weather.current.windSpeed} km/h</span></p>
                </div>
              </div>

              {/* Weather Alert / Advisory */}
              <div className="p-3.5 rounded-2xl bg-amber-50/40 dark:bg-amber-950/10 border border-amber-100/50 dark:border-amber-900/20 text-xs">
                <p className="text-amber-800 dark:text-amber-400 leading-relaxed font-semibold">
                  {weather.irrigationRecommendation}
                </p>
              </div>
            </div>
          )}

          {/* Quick Action Icons Panel */}
          <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-6 rounded-3xl shadow-sm space-y-4">
            <h3 className="font-extrabold text-gray-800 dark:text-gray-200 text-sm">{t('quickActions')}</h3>
            <div className="grid grid-cols-2 gap-3 text-center">
              
              <Link 
                to="/recommend" 
                className="flex flex-col items-center justify-center p-4 rounded-2xl bg-primary-50/40 dark:bg-primary-950/10 border border-primary-100/30 hover:bg-primary-50 dark:hover:bg-primary-950/20 transition-all duration-150"
              >
                <Sprout className="text-primary-600 dark:text-primary-400 mb-2" size={24} />
                <span className="text-[11px] font-bold text-gray-800 dark:text-gray-200">{t('cropAdvisory')}</span>
              </Link>

              <Link 
                to="/disease" 
                className="flex flex-col items-center justify-center p-4 rounded-2xl bg-red-50/40 dark:bg-red-950/10 border border-red-100/30 hover:bg-red-50 dark:hover:bg-red-950/20 transition-all duration-150"
              >
                <Camera className="text-red-600 dark:text-red-400 mb-2" size={24} />
                <span className="text-[11px] font-bold text-gray-800 dark:text-gray-200">Scan Leaf</span>
              </Link>

              <Link 
                to="/voice" 
                className="flex flex-col items-center justify-center p-4 rounded-2xl bg-purple-50/40 dark:bg-purple-950/10 border border-purple-100/30 hover:bg-purple-50 dark:hover:bg-purple-950/20 transition-all duration-150"
              >
                <Mic className="text-purple-600 dark:text-purple-400 mb-2" size={24} />
                <span className="text-[11px] font-bold text-gray-800 dark:text-gray-200">Talk to AI</span>
              </Link>

              <Link 
                to="/calendar" 
                className="flex flex-col items-center justify-center p-4 rounded-2xl bg-blue-50/40 dark:bg-blue-950/10 border border-blue-100/30 hover:bg-blue-50 dark:hover:bg-blue-950/20 transition-all duration-150"
              >
                <CalendarDays className="text-blue-600 dark:text-blue-400 mb-2" size={24} />
                <span className="text-[11px] font-bold text-gray-800 dark:text-gray-200">Calendar</span>
              </Link>

            </div>
          </div>

        </div>
      </div>
      
    </div>
  );
}
