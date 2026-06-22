import React from 'react';
import { NavLink } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { 
  LayoutDashboard, 
  Sprout, 
  FileText, 
  Camera, 
  Mic, 
  Calendar, 
  CloudSun, 
  History, 
  User,
  X
} from 'lucide-react';

export default function Sidebar({ isOpen, toggleSidebar }) {
  const { t } = useLanguage();

  const navItems = [
    { to: "/dashboard", label: t('dashboard'), icon: <LayoutDashboard size={20} /> },
    { to: "/recommend", label: t('cropAdvisory'), icon: <Sprout size={20} /> },
    { to: "/report", label: t('cropReport'), icon: <FileText size={20} /> },
    { to: "/disease", label: t('diseaseDetection'), icon: <Camera size={20} /> },
    { to: "/voice", label: t('voiceAssistant'), icon: <Mic size={20} /> },
    { to: "/calendar", label: t('smartCalendar'), icon: <Calendar size={20} /> },
    { to: "/weather", label: t('weatherIntel'), icon: <CloudSun size={20} /> },
    { to: "/history", label: t('farmAnalytics'), icon: <History size={20} /> },
    { to: "/profile", label: t('profile'), icon: <User size={20} /> },
  ];

  const activeStyle = "flex items-center space-x-3 px-4 py-3 rounded-2xl bg-primary-600 text-white shadow-md glow-green transition-all duration-200";
  const inactiveStyle = "flex items-center space-x-3 px-4 py-3 rounded-2xl text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800/60 hover:text-primary-600 dark:hover:text-primary-400 transition-all duration-150";

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isOpen && (
        <div 
          onClick={toggleSidebar}
          className="fixed inset-0 z-30 bg-black/40 backdrop-blur-sm md:hidden"
        />
      )}

      {/* Sidebar Container */}
      <aside className={`
        fixed top-0 bottom-0 left-0 z-40 w-64 pt-16 bg-white dark:bg-gray-900 border-r border-gray-100 dark:border-gray-800 
        transform transition-transform duration-300 ease-in-out md:translate-x-0 md:static md:z-0 md:pt-0
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        {/* Mobile Header Inside Sidebar */}
        <div className="flex items-center justify-between px-6 py-4 md:hidden border-b border-gray-100 dark:border-gray-800">
          <span className="font-bold text-gray-800 dark:text-gray-200">Navigation</span>
          <button 
            onClick={toggleSidebar}
            className="p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation List */}
        <nav className="flex flex-col space-y-1.5 px-4 py-6 overflow-y-auto h-[calc(100vh-4rem)] md:h-[calc(100vh-5rem)]">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => { if(window.innerWidth < 768) toggleSidebar(); }}
              className={({ isActive }) => isActive ? activeStyle : inactiveStyle}
            >
              {item.icon}
              <span className="font-medium text-sm font-sans">{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
}
