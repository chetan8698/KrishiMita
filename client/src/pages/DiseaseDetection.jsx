import React, { useState, useEffect, useRef } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../utils/api';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, Camera, ShieldAlert, CheckCircle2, History, AlertTriangle, AlertCircle, FileSpreadsheet } from 'lucide-react';

export default function DiseaseDetection() {
  const { t } = useLanguage();
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const fileInputRef = useRef(null);

  // Fetch scan history on mount
  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await api.diseases.getHistory();
      if (res.success) {
        setHistory(res.history);
      }
    } catch (e) {
      console.warn('Failed to fetch disease history:', e.message);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setResult(null); // Clear previous result
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setResult(null);
    }
  };

  const handleScan = async () => {
    if (!selectedFile) return;
    
    setLoading(true);
    setResult(null);

    const formData = new FormData();
    formData.append('image', selectedFile);
    formData.append('cropName', 'crop');

    try {
      const res = await api.diseases.detect(formData);
      if (res.success) {
        setResult(res.report);
        fetchHistory(); // Refresh history
      }
    } catch (e) {
      alert('Scanning failed: ' + e.message);
    } finally {
      setLoading(false);
    }
  };

  const triggerSelectFile = () => {
    fileInputRef.current.click();
  };

  return (
    <div className="p-4 md:p-8 space-y-8 max-w-5xl mx-auto">
      
      <div className="space-y-1">
        <h1 className="text-3xl font-black text-gray-900 dark:text-white font-sans">{t('diseaseDetection')}</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm">
          Upload or take a photo of infected crop leaves to identify crop disease and fetch organic/chemical treatments instantly.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Columns: Scanning interface */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Scan dropzone */}
          <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-6 rounded-3xl shadow-sm space-y-5">
            <h3 className="font-extrabold text-gray-800 dark:text-gray-200 text-sm flex items-center space-x-2">
              <Camera className="text-primary-500" size={18} />
              <span>{t('scanLeaf')}</span>
            </h3>

            {/* Dropzone container */}
            <div 
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              onClick={previewUrl ? null : triggerSelectFile}
              className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all duration-200 relative overflow-hidden flex flex-col items-center justify-center min-h-64
                ${previewUrl ? 'border-primary-400 dark:border-primary-800 bg-gray-50/20 dark:bg-gray-900/30' : 'border-gray-200 dark:border-gray-800 hover:border-primary-500 bg-white dark:bg-gray-900'}
              `}
            >
              <input 
                type="file" 
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="image/*"
                className="hidden"
              />

              {previewUrl ? (
                <div className="relative w-full max-w-sm rounded-xl overflow-hidden aspect-video">
                  <img 
                    src={previewUrl} 
                    alt="Crop Leaf Preview" 
                    className="w-full h-full object-cover"
                  />
                  
                  {/* Scanning sweep animation line */}
                  {loading && (
                    <motion.div 
                      initial={{ top: '0%' }}
                      animate={{ top: '100%' }}
                      transition={{ repeat: Infinity, duration: 1.8, ease: "linear" }}
                      className="absolute left-0 right-0 h-1 bg-primary-400 glow-green z-10 shadow-lg"
                    />
                  )}
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="mx-auto w-12 h-12 rounded-full bg-primary-50 dark:bg-primary-950/40 text-primary-500 flex items-center justify-center">
                    <Upload size={24} />
                  </div>
                  <p className="font-bold text-sm text-gray-700 dark:text-gray-300">{t('dragDrop')}</p>
                  <p className="text-[10px] text-gray-400">Supports JPG, PNG (Max 5MB)</p>
                </div>
              )}
            </div>

            {/* Actions */}
            {previewUrl && (
              <div className="flex space-x-2 pt-2">
                <button
                  onClick={() => { setSelectedFile(null); setPreviewUrl(null); setResult(null); }}
                  className="w-1/3 py-3 border border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/40 text-gray-500 font-bold rounded-2xl text-xs transition-colors"
                >
                  Clear File
                </button>
                <button
                  onClick={handleScan}
                  disabled={loading}
                  className="w-2/3 py-3 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-2xl text-xs transition-all duration-200 shadow-md glow-green"
                >
                  {loading ? t('analyzingImage') : 'Scan Leaf'}
                </button>
              </div>
            )}
          </div>

          {/* Scan Diagnosis result card */}
          <AnimatePresence>
            {result && (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 15 }}
                className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-6 rounded-3xl shadow-sm space-y-6"
              >
                <div className="flex justify-between items-center pb-2 border-b border-gray-50 dark:border-gray-800/80">
                  <h3 className="font-extrabold text-gray-900 dark:text-white text-base">{t('diagnosticResult')}</h3>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold border
                    ${result.severity === 'High' ? 'text-red-600 bg-red-50 border-red-100 dark:bg-red-950/20 dark:border-red-900/30' : ''}
                    ${result.severity === 'Medium' ? 'text-amber-600 bg-amber-50 border-amber-100 dark:bg-amber-950/20 dark:border-amber-900/30' : ''}
                    ${result.severity === 'Low' ? 'text-green-600 bg-green-50 border-green-100 dark:bg-green-950/20 dark:border-green-900/30' : ''}
                  `}>
                    {result.severity} Severity
                  </span>
                </div>

                <div className="space-y-4 text-xs">
                  <div>
                    <span className="text-gray-400 block font-bold uppercase">Identified Disease</span>
                    <span className="text-lg font-black text-gray-900 dark:text-white mt-0.5 block">
                      {result.diseaseName}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                    <div className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-800/40 border border-gray-100 dark:border-gray-800/80 space-y-1">
                      <span className="font-bold text-gray-700 dark:text-gray-300 flex items-center">
                        <AlertTriangle size={14} className="mr-1 text-amber-500" /> {t('cause')}
                      </span>
                      <p className="text-gray-500 dark:text-gray-400 leading-relaxed">{result.cause}</p>
                    </div>

                    <div className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-800/40 border border-gray-100 dark:border-gray-800/80 space-y-1">
                      <span className="font-bold text-gray-700 dark:text-gray-300 flex items-center">
                        <CheckCircle2 size={14} className="mr-1 text-green-500" /> {t('treatment')}
                      </span>
                      <p className="text-gray-500 dark:text-gray-400 leading-relaxed">{result.treatment}</p>
                    </div>

                    <div className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-800/40 border border-gray-100 dark:border-gray-800/80 space-y-1">
                      <span className="font-bold text-gray-700 dark:text-gray-300 flex items-center">
                        <ShieldAlert size={14} className="mr-1 text-primary-500" /> {t('prevention')}
                      </span>
                      <p className="text-gray-500 dark:text-gray-400 leading-relaxed">{result.prevention}</p>
                    </div>
                  </div>
                </div>

              </motion.div>
            )}
          </AnimatePresence>

        </div>

        {/* Right Column: Scan History */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-6 rounded-3xl shadow-sm space-y-4 max-h-[500px] overflow-y-auto">
            <h3 className="font-extrabold text-gray-800 dark:text-gray-200 text-sm flex items-center space-x-2">
              <History className="text-primary-500" size={18} />
              <span>{t('scanHistory')}</span>
            </h3>

            {history.length === 0 ? (
              <p className="text-center text-xs text-gray-500 dark:text-gray-400 py-6">No previous scans recorded.</p>
            ) : (
              <div className="space-y-3">
                {history.map((report) => (
                  <div 
                    key={report._id}
                    onClick={() => setResult(report)}
                    className="flex items-center space-x-3 p-3 rounded-2xl border border-gray-50 dark:border-gray-800 bg-gray-50/20 dark:bg-gray-800/10 hover:bg-gray-50 dark:hover:bg-gray-800/30 cursor-pointer transition-all duration-150"
                  >
                    <div className="w-12 h-12 rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-800 shrink-0">
                      <img 
                        src={report.imagePath} 
                        alt="Leaf Thumbnail" 
                        className="w-full h-full object-cover"
                      />
                    </div>
                    
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <h4 className="text-xs font-bold text-gray-900 dark:text-white truncate">{report.diseaseName}</h4>
                      <div className="flex justify-between items-center">
                        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded
                          ${report.severity === 'High' ? 'text-red-600 bg-red-50 dark:bg-red-950/20' : ''}
                          ${report.severity === 'Medium' ? 'text-amber-600 bg-amber-50 dark:bg-amber-950/20' : ''}
                          ${report.severity === 'Low' ? 'text-green-600 bg-green-50 dark:bg-green-950/20' : ''}
                        `}>
                          {report.severity}
                        </span>
                        <span className="text-[9px] text-gray-400">
                          {new Date(report.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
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
