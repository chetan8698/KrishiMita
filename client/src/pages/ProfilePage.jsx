import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { motion } from 'framer-motion';
import { 
  User, 
  MapPin, 
  AreaChart, 
  Layers, 
  Droplet, 
  Save, 
  CheckCircle2, 
  ChevronRight,
  Phone
} from 'lucide-react';
import { Link } from 'react-router-dom';

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const { t } = useLanguage();

  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [farmSize, setFarmSize] = useState('');
  const [soilType, setSoilType] = useState('Loamy');
  const [waterSource, setWaterSource] = useState('Borewell');
  
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  // Sync state with user profile details
  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setLocation(user.location || '');
      setFarmSize(String(user.farmSize) || '');
      setSoilType(user.soilType || 'Loamy');
      setWaterSource(user.waterSource || 'Borewell');
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccessMsg('');
    setErrorMsg('');

    if (!name || !location || !farmSize) {
      setErrorMsg('Please fill in all profile fields.');
      return;
    }

    if (Number(farmSize) <= 0) {
      setErrorMsg('Farm size must be a positive number.');
      return;
    }

    setLoading(true);
    try {
      const res = await updateProfile({
        name,
        location,
        farmSize: Number(farmSize),
        soilType,
        waterSource
      });

      if (res.success) {
        setSuccessMsg('Profile updated successfully!');
      } else {
        setErrorMsg(res.message || 'Failed to update profile.');
      }
    } catch (e) {
      setErrorMsg('Server connection failed. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-2xl mx-auto">
      
      {/* Header */}
      <div className="space-y-1">
        <div className="flex items-center space-x-1 text-xs text-gray-500">
          <Link to="/dashboard" className="hover:text-primary-600">Dashboard</Link>
          <ChevronRight size={12} />
          <span className="text-gray-800 dark:text-gray-300">Profile settings</span>
        </div>
        <h1 className="text-3xl font-black text-gray-900 dark:text-white font-sans">{t('profile')}</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm">
          Manage your farm properties, water accessibility, and location configurations.
        </p>
      </div>

      {/* Profile Form */}
      <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-6 md:p-8 rounded-3xl shadow-sm space-y-5">
        
        {/* Messages */}
        {successMsg && (
          <div className="flex items-center space-x-2 p-4 rounded-2xl bg-green-50 dark:bg-green-950/20 text-green-600 dark:text-green-400 border border-green-100 dark:border-green-900/30 text-xs">
            <CheckCircle2 size={16} />
            <span>{successMsg}</span>
          </div>
        )}
        {errorMsg && (
          <div className="flex items-center space-x-2 p-4 rounded-2xl bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 border border-red-100 dark:border-red-900/30 text-xs">
            <CheckCircle2 size={16} />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Read-Only Mobile Number */}
        <div>
          <label className="block text-xs font-bold text-gray-400 mb-1.5 uppercase">Registered Mobile (Cannot Change)</label>
          <div className="relative">
            <Phone size={16} className="absolute left-4 top-3.5 text-gray-400" />
            <input
              type="text"
              value={user?.mobileNumber || ''}
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-150 dark:border-gray-800/80 bg-gray-50 dark:bg-gray-800/50 text-gray-400 text-xs focus:outline-none cursor-not-allowed"
              disabled
            />
          </div>
        </div>

        {/* Edit Name */}
        <div>
          <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5 uppercase">{t('fullName')}</label>
          <div className="relative">
            <User size={16} className="absolute left-4 top-3.5 text-gray-400" />
            <input
              type="text"
              placeholder={t('enterName')}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="form-input pl-10 text-xs"
              required
            />
          </div>
        </div>

        {/* Edit Location */}
        <div>
          <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5 uppercase">{t('location')}</label>
          <div className="relative">
            <MapPin size={16} className="absolute left-4 top-3.5 text-gray-400" />
            <input
              type="text"
              placeholder={t('enterLocation')}
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="form-input pl-10 text-xs"
              required
            />
          </div>
        </div>

        {/* Farm Specs Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          
          <div>
            <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5 uppercase">{t('farmSize')}</label>
            <div className="relative">
              <AreaChart size={16} className="absolute left-4 top-3.5 text-gray-400" />
              <input
                type="number"
                step="any"
                min="0"
                value={farmSize}
                onChange={(e) => setFarmSize(e.target.value)}
                className="form-input pl-10 text-xs"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5 uppercase">{t('soilType')}</label>
            <div className="relative">
              <Layers size={16} className="absolute left-4 top-3.5 text-gray-400" />
              <select
                value={soilType}
                onChange={(e) => setSoilType(e.target.value)}
                className="form-input pl-10 text-xs appearance-none"
              >
                <option value="Loamy">Loamy</option>
                <option value="Alluvial">Alluvial</option>
                <option value="Clayey">Clayey</option>
                <option value="Sandy">Sandy</option>
                <option value="Black">Black</option>
                <option value="Red">Red</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5 uppercase">{t('waterSource')}</label>
            <div className="relative">
              <Droplet size={16} className="absolute left-4 top-3.5 text-gray-400" />
              <select
                value={waterSource}
                onChange={(e) => setWaterSource(e.target.value)}
                className="form-input pl-10 text-xs appearance-none"
              >
                <option value="Borewell">Borewell</option>
                <option value="Canal">Canal</option>
                <option value="Well">Well</option>
                <option value="Rainfed">Rainfed</option>
              </select>
            </div>
          </div>

        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="flex items-center justify-center space-x-2 w-full py-4 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-2xl text-xs transition-all duration-200 shadow-md hover:shadow-lg disabled:bg-gray-400 mt-2"
        >
          <Save size={16} />
          <span>{loading ? t('loading') : t('save')}</span>
        </button>

      </form>

    </div>
  );
}
