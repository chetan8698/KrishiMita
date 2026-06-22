import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { motion } from 'framer-motion';
import { Sprout, Calendar, ShieldCheck, MessageSquare, ArrowRight, SunDim, History } from 'lucide-react';

export default function LandingPage() {
  const { t } = useLanguage();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { staggerChildren: 0.15 }
    }
  };

  const itemVariants = {
    hidden: { y: 30, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { duration: 0.6, ease: "easeOut" } }
  };

  return (
    <div className="relative min-h-[calc(100vh-4rem)] flex flex-col items-center justify-between bg-gradient-to-b from-primary-50/40 via-white to-earth-50/20 dark:from-gray-950 dark:to-gray-950">
      
      {/* Background Graphic Accents */}
      <div className="absolute top-1/4 left-1/10 w-72 h-72 bg-primary-200/20 dark:bg-primary-950/10 rounded-full filter blur-3xl" />
      <div className="absolute bottom-1/4 right-1/10 w-96 h-96 bg-amber-100/30 dark:bg-amber-950/10 rounded-full filter blur-3xl" />

      {/* Hero Section */}
      <motion.main 
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="w-full max-w-6xl px-4 py-16 md:py-24 text-center z-10 flex flex-col items-center"
      >
        {/* Animated Badge */}
        <motion.div 
          variants={itemVariants}
          className="inline-flex items-center space-x-2 px-4 py-1.5 mb-6 rounded-full bg-primary-100/60 dark:bg-primary-950/40 text-primary-700 dark:text-primary-300 text-xs font-bold border border-primary-200/50 dark:border-primary-900/30"
        >
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-primary-500"></span>
          </span>
           <span>Welcome to KrishiMitra</span>
        </motion.div>

        {/* Hero Headline */}
        <motion.h1 
          variants={itemVariants}
          className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-gray-900 dark:text-white max-w-3xl leading-tight font-sans"
        >
          {t('heroTitle').split(' ').map((word, i) => (
            word === 'AI' || word === 'स्मार्ट' || word === 'कृषि' || word === 'सलाहकार' ? (
              <span key={i} className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-amber-500 dark:from-primary-400 dark:to-amber-400"> {word} </span>
            ) : <span key={i}> {word} </span>
          ))}
        </motion.h1>

        {/* Hero Subtitle */}
        <motion.p 
          variants={itemVariants}
          className="mt-6 text-base sm:text-lg md:text-xl text-gray-600 dark:text-gray-400 max-w-2xl font-normal leading-relaxed"
        >
          {t('heroSubtitle')}
        </motion.p>

        {/* CTA Buttons */}
        <motion.div 
          variants={itemVariants}
          className="mt-10 flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4 w-full px-6"
        >
          <Link 
            to="/register" 
            className="flex items-center justify-center space-x-2 w-full sm:w-auto px-8 py-4 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-2xl transition-all duration-200 shadow-lg hover:shadow-xl hover:shadow-primary-600/20 dark:hover:shadow-primary-950/20 transform hover:-translate-y-0.5 border border-primary-500"
          >
            <span>{t('getStarted')}</span>
            <ArrowRight size={18} />
          </Link>
          <Link 
            to="/login" 
            className="flex items-center justify-center w-full sm:w-auto px-8 py-4 bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-800 font-bold rounded-2xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-all duration-200"
          >
            <span>{t('login')}</span>
          </Link>
        </motion.div>
      </motion.main>

      {/* Features Grid */}
      <section className="w-full bg-white/40 dark:bg-gray-900/30 backdrop-blur-md border-t border-gray-100 dark:border-gray-800 py-16 px-4 z-10">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-center text-gray-800 dark:text-gray-200 mb-12">
            {t('howItWorks')}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            
            {/* Capability 1: Advisory */}
            <div className="p-6 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-3xl shadow-sm hover-card">
              <div className="bg-primary-100 dark:bg-primary-950/40 p-3 rounded-2xl text-primary-600 dark:text-primary-400 inline-block">
                <Sprout size={24} />
              </div>
              <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200 mt-4">{t('cropAdvisory')}</h3>
              <p className="text-gray-600 dark:text-gray-400 text-sm mt-2">{t('advisoryDesc')}</p>
            </div>

            {/* Capability 2: Calendar */}
            <div className="p-6 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-3xl shadow-sm hover-card">
              <div className="bg-amber-100 dark:bg-amber-950/40 p-3 rounded-2xl text-amber-600 dark:text-amber-400 inline-block">
                <Calendar size={24} />
              </div>
              <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200 mt-4">{t('smartCalendar')}</h3>
              <p className="text-gray-600 dark:text-gray-400 text-sm mt-2">{t('calendarDesc')}</p>
            </div>

            {/* Capability 3: Disease */}
            <div className="p-6 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-3xl shadow-sm hover-card">
              <div className="bg-red-100 dark:bg-red-950/40 p-3 rounded-2xl text-red-600 dark:text-red-400 inline-block">
                <ShieldCheck size={24} />
              </div>
              <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200 mt-4">{t('diseaseDetection')}</h3>
              <p className="text-gray-600 dark:text-gray-400 text-sm mt-2">{t('diseaseDesc')}</p>
            </div>

            {/* Capability 4: Voice AI */}
            <div className="p-6 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-3xl shadow-sm hover-card">
              <div className="bg-primary-100 dark:bg-primary-950/40 p-3 rounded-2xl text-primary-600 dark:text-primary-400 inline-block">
                <MessageSquare size={24} />
              </div>
              <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200 mt-4">{t('voiceAssistant')}</h3>
              <p className="text-gray-600 dark:text-gray-400 text-sm mt-2">{t('voiceDesc')}</p>
            </div>

          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="w-full py-6 text-center border-t border-gray-100 dark:border-gray-800 text-xs text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-950">
        {/* <p>© 2026 KrishiMitra AI - Hackathon Project for Smart Agricultural Advisory.</p> */}
      </footer>

    </div>
  );
}
