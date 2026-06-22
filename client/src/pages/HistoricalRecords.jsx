import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../utils/api';
import { motion } from 'framer-motion';
import { 
  History, 
  Layers, 
  Activity, 
  ShieldAlert, 
  AlertTriangle,
  ChevronRight,
  TrendingUp,
  Info
} from 'lucide-react';
import { Link } from 'react-router-dom';

// Recharts imports
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';

export default function HistoricalRecords() {
  const { t } = useLanguage();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await api.analytics.getDashboard();
        if (res.success) {
          setData(res.data);
        }
      } catch (e) {
        console.warn('Failed to fetch analytics:', e.message);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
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

  if (!data) {
    return (
      <div className="p-4 md:p-8 text-center text-gray-500">
        Failed to compile analytics telemetry. Please verify connection.
      </div>
    );
  }

  // Format date for chart axis
  const chartData = data.soilTrends.map(item => ({
    date: new Date(item.recordedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
    pH: item.ph,
    Moisture: item.moisture,
    Temperature: item.temperature
  }));

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-5xl mx-auto">
      
      {/* Header */}
      <div className="space-y-1">
        <div className="flex items-center space-x-1 text-xs text-gray-500">
          <Link to="/dashboard" className="hover:text-primary-600">Dashboard</Link>
          <ChevronRight size={12} />
          <span className="text-gray-800 dark:text-gray-300">Historical Records</span>
        </div>
        <h1 className="text-3xl font-black text-gray-900 dark:text-white font-sans">{t('historyTitle')}</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm">
          Browse historical crop cultivations, diagnostic scans, and soil telemetry trends.
        </p>
      </div>

      {/* Rotation Warning Banner */}
      {data.rotationWarning && (
        <div className="flex items-start space-x-3 p-5 rounded-3xl bg-amber-50 dark:bg-amber-950/20 text-amber-800 dark:text-amber-300 border border-amber-200/50 dark:border-amber-900/30 shadow-sm">
          <AlertTriangle size={22} className="shrink-0 text-amber-500 mt-0.5 animate-pulse" />
          <div className="space-y-1 text-xs leading-relaxed">
            <h4 className="font-bold">{t('insightRotationWarning')}</h4>
            <p>{data.rotationWarning}</p>
          </div>
        </div>
      )}

      {/* Grid: Charts & Details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Soil Health Trend Line Chart */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-6 rounded-3xl shadow-sm space-y-4">
          <h3 className="font-extrabold text-gray-800 dark:text-gray-200 text-sm flex items-center space-x-2">
            <Activity className="text-primary-500" size={18} />
            <span>{t('soilHealthTrends')}</span>
          </h3>

          {chartData.length === 0 ? (
            <p className="text-center text-xs text-gray-500 dark:text-gray-400 py-16">
              No soil logs recorded yet. Recommendations calculate soil data trends automatically.
            </p>
          ) : (
            <div className="h-64 sm:h-72 w-full text-[10px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 5, right: 5, left: -25, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" className="dark:hidden" />
                  <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" className="hidden dark:block" />
                  <XAxis dataKey="date" stroke="#9ca3af" />
                  <YAxis stroke="#9ca3af" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'rgba(255, 255, 255, 0.95)',
                      borderRadius: '16px',
                      border: '1px solid #e5e7eb',
                      color: '#111'
                    }} 
                  />
                  <Legend />
                  <Line type="monotone" dataKey="pH" stroke="#22c55e" strokeWidth={2.5} activeDot={{ r: 6 }} />
                  <Line type="monotone" dataKey="Moisture" stroke="#3b82f6" strokeWidth={2} />
                  <Line type="monotone" dataKey="Temperature" stroke="#f59e0b" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Selected Crop History list */}
        <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-6 rounded-3xl shadow-sm space-y-4 max-h-[350px] overflow-y-auto">
          <h3 className="font-extrabold text-gray-800 dark:text-gray-200 text-sm flex items-center space-x-2">
            <Layers className="text-primary-500" size={18} />
            <span>{t('cropCultivationHistory')}</span>
          </h3>

          {data.cropHistory.length === 0 ? (
            <p className="text-center text-xs text-gray-500 dark:text-gray-400 py-12">No crop cycles selected yet.</p>
          ) : (
            <div className="space-y-3">
              {data.cropHistory.map((crop) => (
                <div 
                  key={crop._id}
                  className="p-3 border border-gray-50 dark:border-gray-800/80 bg-gray-50/20 dark:bg-gray-800/10 rounded-2xl text-xs space-y-1.5"
                >
                  <div className="flex justify-between items-center">
                    <h4 className="font-extrabold text-gray-900 dark:text-white">{crop.cropName}</h4>
                    <span className="text-[10px] text-gray-400">
                      {new Date(crop.sowingDate).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-[10px] text-gray-500 dark:text-gray-400">
                    Harvest Date: {new Date(crop.expectedHarvestDate).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

      {/* Bottom Grid: Scans & Recommendations Logs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Recommendation history */}
        <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-6 rounded-3xl shadow-sm space-y-4 max-h-80 overflow-y-auto">
          <h3 className="font-extrabold text-gray-800 dark:text-gray-200 text-sm flex items-center space-x-2">
            <TrendingUp className="text-primary-500" size={18} />
            <span>{t('recommendationLogs')}</span>
          </h3>

          {data.recommendationLogs.length === 0 ? (
            <p className="text-center text-xs text-gray-500 dark:text-gray-400 py-8">No recommendation logs recorded.</p>
          ) : (
            <div className="space-y-3">
              {data.recommendationLogs.map((log) => (
                <div 
                  key={log._id}
                  className="p-3 border border-gray-50 dark:border-gray-800 bg-gray-50/20 dark:bg-gray-800/10 rounded-2xl text-xs flex justify-between items-center"
                >
                  <div>
                    <span className="font-extrabold text-gray-950 dark:text-gray-100">
                      Soil type: {log.soilType} (pH {log.soilPh})
                    </span>
                    <p className="text-[9px] text-gray-400 mt-0.5">
                      Top Crop Recommended: {log.recommendedCrops[0]?.name || 'N/A'}
                    </p>
                  </div>
                  <span className="text-[9px] text-gray-400 bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded">
                    {new Date(log.createdAt).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Disease diagnostic logs */}
        <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-6 rounded-3xl shadow-sm space-y-4 max-h-80 overflow-y-auto">
          <h3 className="font-extrabold text-gray-800 dark:text-gray-200 text-sm flex items-center space-x-2">
            <ShieldAlert className="text-primary-500" size={18} />
            <span>Disease Diagnostics Scan History</span>
          </h3>

          {data.diseaseLogs.length === 0 ? (
            <p className="text-center text-xs text-gray-500 dark:text-gray-400 py-8">No scans recorded.</p>
          ) : (
            <div className="space-y-3">
              {data.diseaseLogs.map((log) => (
                <div 
                  key={log._id}
                  className="p-3 border border-gray-50 dark:border-gray-800 bg-gray-50/20 dark:bg-gray-800/10 rounded-2xl text-xs flex justify-between items-center"
                >
                  <div className="min-w-0">
                    <span className="font-extrabold text-gray-950 dark:text-gray-100 block truncate">
                      {log.diseaseName}
                    </span>
                    <span className={`text-[9px] font-bold mt-0.5 inline-block 
                      ${log.severity === 'High' ? 'text-red-500' : ''}
                      ${log.severity === 'Medium' ? 'text-amber-500' : ''}
                      ${log.severity === 'Low' ? 'text-green-500' : ''}
                    `}>
                      {log.severity} severity
                    </span>
                  </div>
                  <span className="text-[9px] text-gray-400 shrink-0 bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded">
                    {new Date(log.createdAt).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
