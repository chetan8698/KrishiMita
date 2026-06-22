import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { Sprout, Phone, Lock, ArrowRight, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';

export default function LoginPage() {
  const { login } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [mobileNumber, setMobileNumber] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (mobileNumber.length < 10) {
      setErrorMsg('Please enter a valid 10-digit mobile number.');
      return;
    }

    if (!password) {
      setErrorMsg('Please enter your password.');
      return;
    }

    setLoading(true);
    try {
      const res = await login(mobileNumber, password);
      if (res.success) {
        navigate('/dashboard');
      } else {
        setErrorMsg(res.message || 'Login failed. Please check credentials.');
      }
    } catch (e) {
      setErrorMsg('Server connection failed. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12 bg-gradient-to-b from-primary-50/20 to-earth-50/10 dark:from-gray-950 dark:to-gray-950">
      
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow-xl rounded-3xl p-8 relative overflow-hidden"
      >
        
        {/* Brand Header */}
        <div className="flex flex-col items-center mb-8">
          <div className="bg-primary-500 p-3 rounded-2xl text-white glow-green mb-3">
            <Sprout size={32} />
          </div>
          <h2 className="text-2xl font-extrabold text-gray-900 dark:text-white font-sans">{t('login')}</h2>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Welcome back to KrishiMitra AI</p>
        </div>

        {/* Error Flag */}
        {errorMsg && (
          <div className="flex items-center space-x-2 p-4 mb-6 rounded-2xl bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 border border-red-100 dark:border-red-900/30 text-sm">
            <AlertCircle size={18} className="shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">{t('mobileNumber')}</label>
            <div className="relative">
              <Phone size={18} className="absolute left-4 top-3.5 text-gray-400" />
              <input
                type="tel"
                placeholder={t('enterMobile')}
                value={mobileNumber}
                onChange={(e) => setMobileNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
                className="form-input pl-11"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">{t('password')}</label>
            <div className="relative">
              <Lock size={18} className="absolute left-4 top-3.5 text-gray-400" />
              <input
                type="password"
                placeholder={t('enterPassword')}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="form-input pl-11"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex items-center justify-center space-x-2 w-full py-4 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-2xl transition-all duration-200 shadow-md hover:shadow-lg disabled:bg-gray-400 mt-2"
          >
            {loading ? <span>{t('loading')}</span> : (
              <>
                <span>{t('login')}</span>
                <ArrowRight size={18} />
              </>
            )}
          </button>
        </form>

        <div className="text-center mt-6">
          <Link 
            to="/register" 
            className="text-sm font-semibold text-primary-600 dark:text-primary-400 hover:underline"
          >
            {t('dontHaveAccount')}
          </Link>
        </div>

      </motion.div>
    </div>
  );
}
