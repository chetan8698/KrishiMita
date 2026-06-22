import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../utils/api';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  FileText, 
  Download, 
  Calendar, 
  TrendingUp, 
  Droplet, 
  ShieldAlert, 
  RotateCw,
  Sprout,
  ArrowLeft,
  ChevronRight,
  Info
} from 'lucide-react';

export default function CropReport() {
  const { user } = useAuth();
  const { t, language } = useLanguage();
  
  const [selectedCrop, setSelectedCrop] = useState(null);
  const [cropDetail, setCropDetail] = useState(null);
  const [calendar, setCalendar] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReportData = async () => {
      try {
        const calRes = await api.calendar.get();
        if (calRes.success && calRes.selectedCrop) {
          setSelectedCrop(calRes.selectedCrop);
          setCalendar(calRes.calendar || []);
          
          // Fetch full crop details
          const cropRes = await api.crops.getDetail(calRes.selectedCrop.cropId);
          if (cropRes.success) {
            setCropDetail(cropRes.crop);
          }
        }
      } catch (err) {
        console.warn('Report fetch error:', err.message);
      } finally {
        setLoading(false);
      }
    };
    
    fetchReportData();
  }, []);

  const handlePrint = () => {
    window.print();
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

  if (!selectedCrop || !cropDetail) {
    return (
      <div className="p-4 md:p-8 space-y-6 max-w-xl mx-auto text-center py-16">
        <div className="bg-amber-100 dark:bg-amber-950/20 p-4 rounded-full text-amber-600 dark:text-amber-400 inline-block mb-4">
          <Info size={40} />
        </div>
        <h2 className="text-2xl font-extrabold text-gray-900 dark:text-white">No Crop Selected</h2>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-2 max-w-sm mx-auto">
          Please calculate your crop recommendations and select a crop to cultivate before viewing this report.
        </p>
        <div className="pt-6">
          <Link 
            to="/recommend"
            className="px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-2xl text-sm transition-colors shadow-md"
          >
            Go to Crop Advisory
          </Link>
        </div>
      </div>
    );
  }

  // Localized crop names
  const displayName = language === 'hi' ? cropDetail.nameHindi : language === 'mr' ? cropDetail.nameMarathi : cropDetail.name;
  
  // Calculate financial projection details
  const seedCostTotal = cropDetail.seedCostPerAcre * user.farmSize;
  const revenueTotal = cropDetail.revenuePerAcre * user.farmSize;
  const estimateOtherCosts = user.farmSize * 1500; // tilling, weeding, water etc.
  const netProfitTotal = revenueTotal - seedCostTotal - estimateOtherCosts;

  return (
    <div className="p-4 md:p-8 space-y-8 max-w-4xl mx-auto printable-report">
      
      {/* Print styles style block */}
      <style>{`
        @media print {
          body {
            background: white !important;
            color: black !important;
            font-size: 12px !important;
          }
          header, aside, footer, .no-print {
            display: none !important;
          }
          .printable-report {
            padding: 0 !important;
            margin: 0 !important;
            max-width: 100% !important;
          }
          .card-print {
            border: 1px solid #ccc !important;
            box-shadow: none !important;
            page-break-inside: avoid !important;
          }
        }
      `}</style>

      {/* Header Row (No Print) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div className="space-y-1">
          <div className="flex items-center space-x-1 text-xs text-gray-500">
            <Link to="/dashboard" className="hover:text-primary-600">Dashboard</Link>
            <ChevronRight size={12} />
            <span className="text-gray-800 dark:text-gray-300">Crop Report</span>
          </div>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white font-sans">{t('cropReportTitle')}</h1>
        </div>

        <button
          onClick={handlePrint}
          className="flex items-center justify-center space-x-2 px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-2xl text-sm transition-all duration-200 shadow-md hover:shadow-lg self-start sm:self-auto"
        >
          <Download size={18} />
          <span>{t('downloadPdf')}</span>
        </button>
      </div>

      {/* Main Report Document Container */}
      <div className="space-y-6">
        
        {/* Cover Block */}
        <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-8 rounded-3xl shadow-sm space-y-6 card-print">
          <div className="flex justify-between items-start">
            <div className="space-y-1.5">
              <span className="text-xs font-bold text-primary-600 dark:text-primary-400 uppercase tracking-widest">
                Agricultural Advisory Certificate
              </span>
              <h2 className="text-3xl font-black text-gray-900 dark:text-white leading-tight">
                {displayName} Cultivation Plan
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Prepared for farmer <span className="font-semibold text-gray-700 dark:text-gray-300">{user.name}</span> • Farm Size: {user.farmSize} Acres
              </p>
            </div>
            <div className="bg-primary-100 dark:bg-primary-950/40 p-3 rounded-2xl text-primary-600 dark:text-primary-400">
              <Sprout size={36} />
            </div>
          </div>

          <hr className="border-gray-100 dark:border-gray-800/80" />

          {/* Quick specs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
            <div>
              <span className="text-gray-400 block font-bold uppercase">Sowing Date</span>
              <span className="font-extrabold text-gray-800 dark:text-gray-200 mt-0.5 block">
                {new Date(selectedCrop.sowingDate).toLocaleDateString()}
              </span>
            </div>
            <div>
              <span className="text-gray-400 block font-bold uppercase">Expected Harvest</span>
              <span className="font-extrabold text-gray-800 dark:text-gray-200 mt-0.5 block">
                {new Date(selectedCrop.expectedHarvestDate).toLocaleDateString()}
              </span>
            </div>
            <div>
              <span className="text-gray-400 block font-bold uppercase">Crop Duration</span>
              <span className="font-extrabold text-gray-800 dark:text-gray-200 mt-0.5 block">
                {cropDetail.durationDays} Days
              </span>
            </div>
            <div>
              <span className="text-gray-400 block font-bold uppercase">Water Needs</span>
              <span className="font-extrabold text-gray-800 dark:text-gray-200 mt-0.5 block">
                {cropDetail.waterRequirement}
              </span>
            </div>
          </div>
        </div>

        {/* Suitability & Advisory details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Suitability block */}
          <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-6 rounded-3xl shadow-sm space-y-4 card-print">
            <h3 className="font-extrabold text-gray-800 dark:text-gray-200 text-sm flex items-center space-x-2">
              <Info className="text-primary-500" size={18} />
              <span>{t('suitabilityAnalysis')}</span>
            </h3>
            <div className="space-y-3 text-xs leading-relaxed">
              <div className="p-3 bg-gray-50 dark:bg-gray-800/40 rounded-xl">
                <span className="font-bold text-gray-700 dark:text-gray-300 block mb-0.5">Soil Suitability</span>
                <p className="text-gray-500 dark:text-gray-400">
                  Supported soils: {cropDetail.soilTypes.join(', ')}. Your soil type is {user.soilType}. Optimal pH range is {cropDetail.minPh} - {cropDetail.maxPh}.
                </p>
              </div>
              <div className="p-3 bg-gray-50 dark:bg-gray-800/40 rounded-xl">
                <span className="font-bold text-gray-700 dark:text-gray-300 block mb-0.5">Recommendations Reason</span>
                <p className="text-gray-500 dark:text-gray-400">{cropDetail.whyRecommended}</p>
              </div>
            </div>
          </div>

          {/* Financial projection block */}
          <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-6 rounded-3xl shadow-sm space-y-4 card-print">
            <h3 className="font-extrabold text-gray-800 dark:text-gray-200 text-sm flex items-center space-x-2">
              <TrendingUp className="text-primary-500" size={18} />
              <span>{t('financialAnalysis')}</span>
            </h3>
            
            <div className="divide-y divide-gray-50 dark:divide-gray-800/60 text-xs">
              <div className="flex justify-between py-2.5">
                <span className="text-gray-500 dark:text-gray-400">Seed Cost Estimate</span>
                <span className="font-semibold text-gray-800 dark:text-gray-200">₹{seedCostTotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between py-2.5">
                <span className="text-gray-500 dark:text-gray-400">Other Cultivation Costs</span>
                <span className="font-semibold text-gray-800 dark:text-gray-200">₹{estimateOtherCosts.toLocaleString()}</span>
              </div>
              <div className="flex justify-between py-2.5">
                <span className="text-gray-500 dark:text-gray-400">Projected Crop Yield</span>
                <span className="font-semibold text-gray-800 dark:text-gray-200">{(cropDetail.expectedYield * user.farmSize).toFixed(1)} Tons</span>
              </div>
              <div className="flex justify-between py-2.5">
                <span className="text-gray-500 dark:text-gray-400">Estimated Gross Revenue</span>
                <span className="font-extrabold text-green-600 dark:text-green-400">₹{revenueTotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between py-3 font-bold text-sm">
                <span className="text-gray-800 dark:text-gray-100">Projected Net Profit</span>
                <span className="text-primary-600 dark:text-primary-400 font-extrabold">₹{netProfitTotal.toLocaleString()}</span>
              </div>
            </div>
          </div>

        </div>

        {/* Fertilizer schedule */}
        <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-6 rounded-3xl shadow-sm space-y-4 card-print">
          <h3 className="font-extrabold text-gray-800 dark:text-gray-200 text-sm flex items-center space-x-2">
            <Calendar className="text-primary-500" size={18} />
            <span>Fertilizer Advisory Schedule</span>
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-gray-100 dark:border-gray-800 text-gray-400 font-bold">
                  <th className="py-2.5">Growth Stage</th>
                  <th className="py-2.5">Due Time</th>
                  <th className="py-2.5">Fertilizer Name</th>
                  <th className="py-2.5">Dosage / Acre</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 dark:divide-gray-800/40 text-gray-600 dark:text-gray-400">
                {cropDetail.fertilizerGuidance.map((f, idx) => {
                  const fertDate = new Date(selectedCrop.sowingDate);
                  fertDate.setDate(fertDate.getDate() + f.daysAfterSowing);
                  return (
                    <tr key={idx}>
                      <td className="py-3 font-semibold text-gray-800 dark:text-gray-200">{f.stage}</td>
                      <td className="py-3">Day {f.daysAfterSowing} ({fertDate.toLocaleDateString()})</td>
                      <td className="py-3">{f.fertilizerName}</td>
                      <td className="py-3">{f.dosage}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Irrigation and Care plan */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Irrigation */}
          <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-6 rounded-3xl shadow-sm space-y-3 card-print">
            <h3 className="font-extrabold text-gray-800 dark:text-gray-200 text-sm flex items-center space-x-2">
              <Droplet className="text-primary-500" size={18} />
              <span>{t('irrigationGuidance')}</span>
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
              {cropDetail.irrigationGuidance}
            </p>
          </div>

          {/* Disease considerations */}
          <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-6 rounded-3xl shadow-sm space-y-3 card-print">
            <h3 className="font-extrabold text-gray-800 dark:text-gray-200 text-sm flex items-center space-x-2">
              <ShieldAlert className="text-primary-500" size={18} />
              <span>Crop Health Warnings</span>
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
              {cropDetail.whyNotRecommended}
            </p>
          </div>

        </div>

        {/* Rotation advice */}
        <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-6 rounded-3xl shadow-sm space-y-3 card-print">
          <h3 className="font-extrabold text-gray-800 dark:text-gray-200 text-sm flex items-center space-x-2">
            <RotateCw className="text-primary-500" size={18} />
            <span>{t('cropRotationNotes')}</span>
          </h3>
          <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
            To maintain soil microbial activity, avoid repeating the cultivation of {displayName} next season.
            Instead, consider rotating with legumes (Soybean, Groundnut, Gram) which fix nitrogen in your soil naturally and reduce chemical fertilizer dependencies.
          </p>
        </div>

      </div>

      {/* Back button (No Print) */}
      <div className="text-center pt-4 no-print">
        <Link 
          to="/dashboard"
          className="inline-flex items-center space-x-1 text-sm font-bold text-gray-500 hover:text-primary-600 transition-colors"
        >
          <ArrowLeft size={16} />
          <span>{t('backToHome')}</span>
        </Link>
      </div>

    </div>
  );
}













