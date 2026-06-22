import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../utils/api';
import { 
  Sun, 
  CloudRain, 
  Cloud, 
  Wind, 
  Droplet, 
  Thermometer, 
  AlertTriangle,
  ArrowRight,
  ChevronRight,
  Info,
  Calendar
} from 'lucide-react';
import { Link } from 'react-router-dom';

export default function WeatherDashboard() {
  const { t } = useLanguage();
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchWeather = async () => {
      try {
        const res = await api.weather.getReport();
        if (res.success) {
          setWeather(res);
        }
      } catch (e) {
        console.warn('Failed to fetch weather:', e.message);
      } finally {
        setLoading(false);
      }
    };
    fetchWeather();
  }, []);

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

  if (!weather) {
    return (
      <div className="p-4 md:p-8 text-center text-gray-500">
        Failed to load weather intelligence. Please check server status.
      </div>
    );
  }

  // Map condition to icons
  const getWeatherIcon = (conditionText, size = 24) => {
    const cond = conditionText.toLowerCase();
    if (cond.includes('rain') || cond.includes('shower') || cond.includes('precip')) {
      return <CloudRain size={size} className="text-blue-500" />;
    } else if (cond.includes('cloud')) {
      return <Cloud size={size} className="text-gray-400 dark:text-gray-500" />;
    } else if (cond.includes('wind')) {
      return <Wind size={size} className="text-teal-500" />;
    } else {
      return <Sun size={size} className="text-amber-500" />;
    }
  };

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-5xl mx-auto">
      
      {/* Header */}
      <div className="space-y-1">
        <div className="flex items-center space-x-1 text-xs text-gray-500">
          <Link to="/dashboard" className="hover:text-primary-600">Dashboard</Link>
          <ChevronRight size={12} />
          <span className="text-gray-800 dark:text-gray-300">Weather Intelligence</span>
        </div>
        <h1 className="text-3xl font-black text-gray-900 dark:text-white font-sans">{t('weatherTitle')}</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm">
          Live localized weather analytics with agricultural advisories.
        </p>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left: Weather cards */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Card: Current Weather Status */}
          <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-6 rounded-3xl shadow-sm space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <span className="text-xs font-bold text-primary-600 dark:text-primary-400 uppercase">Live Weather Readings</span>
                <h3 className="text-2xl font-black text-gray-900 dark:text-white mt-0.5">{weather.location}</h3>
              </div>
              <div className="bg-primary-50 dark:bg-primary-950/30 p-3 rounded-2xl">
                {getWeatherIcon(weather.current.rainfallForecast, 36)}
              </div>
            </div>

            {/* Weather Gauges Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
              <div className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-800/40 border border-gray-100 dark:border-gray-800/80 flex items-center space-x-3">
                <div className="bg-white dark:bg-gray-900 p-2 rounded-xl text-red-500">
                  <Thermometer size={20} />
                </div>
                <div>
                  <span className="text-gray-450 block font-bold text-[9px] uppercase">Temperature</span>
                  <span className="font-extrabold text-gray-800 dark:text-gray-200 text-base">{weather.current.temp}°C</span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-800/40 border border-gray-100 dark:border-gray-800/80 flex items-center space-x-3">
                <div className="bg-white dark:bg-gray-900 p-2 rounded-xl text-blue-500">
                  <Droplet size={20} />
                </div>
                <div>
                  <span className="text-gray-450 block font-bold text-[9px] uppercase">Humidity</span>
                  <span className="font-extrabold text-gray-800 dark:text-gray-200 text-base">{weather.current.humidity}%</span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-800/40 border border-gray-100 dark:border-gray-800/80 flex items-center space-x-3">
                <div className="bg-white dark:bg-gray-900 p-2 rounded-xl text-teal-500">
                  <Wind size={20} />
                </div>
                <div>
                  <span className="text-gray-450 block font-bold text-[9px] uppercase">Wind Speed</span>
                  <span className="font-extrabold text-gray-800 dark:text-gray-200 text-base">{weather.current.windSpeed} km/h</span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-800/40 border border-gray-100 dark:border-gray-800/80 flex items-center space-x-3">
                <div className="bg-white dark:bg-gray-900 p-2 rounded-xl text-amber-500">
                  <Sun size={20} />
                </div>
                <div>
                  <span className="text-gray-450 block font-bold text-[9px] uppercase">Forecast</span>
                  <span className="font-extrabold text-gray-800 dark:text-gray-200 text-xs block truncate max-w-28">{weather.current.rainfallForecast}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Card: Weather Advisories */}
          <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-6 rounded-3xl shadow-sm space-y-4">
            <h3 className="font-extrabold text-gray-800 dark:text-gray-200 text-sm flex items-center space-x-2">
              <Info className="text-primary-500" size={18} />
              <span>{t('irrigationAdvice')}</span>
            </h3>
            <div className="p-4 rounded-2xl bg-primary-50/40 dark:bg-primary-950/10 border border-primary-100/50 dark:border-primary-900/20 text-xs leading-relaxed text-primary-800 dark:text-primary-400">
              <p className="font-bold mb-1">AI Recommendation:</p>
              <p>{weather.irrigationRecommendation}</p>
            </div>
          </div>

          {/* Card: 5-day agricultural forecast */}
          <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-6 rounded-3xl shadow-sm space-y-4">
            <h3 className="font-extrabold text-gray-800 dark:text-gray-200 text-sm flex items-center space-x-2">
              <Calendar className="text-primary-500" size={18} />
              <span>{t('weeklyForecast')}</span>
            </h3>
            
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {weather.forecast.map((f, idx) => (
                <div 
                  key={idx}
                  className="p-4 rounded-2xl border border-gray-50 dark:border-gray-800 bg-gray-50/20 dark:bg-gray-800/10 text-center flex flex-col items-center justify-between gap-2 text-xs"
                >
                  <span className="font-bold text-gray-500 dark:text-gray-400">{f.day}</span>
                  <div className="py-2">
                    {getWeatherIcon(f.condition, 24)}
                  </div>
                  <div className="space-y-0.5">
                    <span className="font-black text-gray-900 dark:text-white block">{f.temp}°C</span>
                    <span className="text-[10px] text-gray-400 block">{f.condition}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right: Weather alerts */}
        <div className="space-y-6">
          
          {/* Weather Alerts List */}
          <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-6 rounded-3xl shadow-sm space-y-4">
            <h3 className="font-extrabold text-gray-800 dark:text-gray-200 text-sm flex items-center space-x-2">
              <AlertTriangle className="text-amber-500 animate-pulse" size={18} />
              <span>{t('alertsTitle')}</span>
            </h3>

            {weather.alerts.length === 0 ? (
              <p className="text-center text-xs text-gray-500 dark:text-gray-400 py-6">No hazardous alerts active.</p>
            ) : (
              <div className="space-y-3">
                {weather.alerts.map((alert, index) => (
                  <div 
                    key={index}
                    className="p-4 rounded-2xl bg-amber-50/20 dark:bg-amber-950/5 border border-amber-100/50 dark:border-amber-900/20 text-xs text-amber-800 dark:text-amber-300 leading-relaxed font-semibold flex space-x-2"
                  >
                    <AlertTriangle size={16} className="shrink-0 text-amber-500 mt-0.5" />
                    <p>{alert}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

      </div>

    </div>
  );
}
