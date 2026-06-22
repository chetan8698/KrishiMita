import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { Sprout, Sun, Moon, Globe, LogOut, User, Bell, Menu, X } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../utils/api';

export default function Navbar({ toggleMobileSidebar }) {
  const { user, logout, isAuthenticated } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [showLangMenu, setShowLangMenu] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [showNotifMenu, setShowNotifMenu] = useState(false);

  // Fetch notifications if authenticated
  useEffect(() => {
    if (isAuthenticated) {
      const fetchNotifications = async () => {
        try {
          const res = await api.calendar.getNotifications();
          if (res.success) {
            setNotifications(res.notifications);
          }
        } catch (e) {
          console.warn('Could not fetch notifications:', e.message);
        }
      };
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 30000); // 30s polling
      return () => clearInterval(interval);
    }
  }, [isAuthenticated]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const markAsRead = async (id) => {
    try {
      await api.calendar.readNotification(id);
      setNotifications(notifications.map(n => n._id === id ? { ...n, isRead: true } : n));
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full glass shadow-sm transition-colors duration-200">
      <div className="flex items-center justify-between px-4 py-3 md:px-8">
        
        {/* Left Side: Logo & Brand */}
        <div className="flex items-center space-x-2">
          {isAuthenticated && (
            <button 
              onClick={toggleMobileSidebar}
              className="p-2 mr-1 text-gray-600 dark:text-gray-300 md:hidden rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
              aria-label="Toggle Sidebar"
            >
              <Menu size={22} />
            </button>
          )}
          <Link to={isAuthenticated ? "/dashboard" : "/"} className="flex items-center space-x-2">
            <div className="bg-primary-500 p-2 rounded-xl text-white glow-green">
              <Sprout size={24} />
            </div>
            <span className="text-xl font-bold tracking-tight text-primary-600 dark:text-primary-400 font-sans">
              {t('appTitle')}
            </span>
          </Link>
        </div>

        {/* Right Side: Lang, Theme, Notifications, Profile */}
        <div className="flex items-center space-x-3">
          
          {/* Language Switcher */}
          <div className="relative">
            <button
              onClick={() => { setShowLangMenu(!showLangMenu); setShowNotifMenu(false); }}
              className="flex items-center space-x-1 px-3 py-2 text-sm text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors duration-150"
            >
              <Globe size={18} className="text-primary-500" />
              <span className="hidden sm:inline font-medium uppercase">{language}</span>
            </button>
            
            {showLangMenu && (
              <div className="absolute right-0 mt-2 w-36 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl shadow-xl py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                <button
                  onClick={() => { setLanguage('en'); setShowLangMenu(false); }}
                  className={`w-full text-left px-4 py-2 text-sm ${language === 'en' ? 'text-primary-600 font-semibold bg-primary-50 dark:bg-primary-950/30' : 'text-gray-700 dark:text-gray-300'} hover:bg-gray-50 dark:hover:bg-gray-800`}
                >
                  English
                </button>
                <button
                  onClick={() => { setLanguage('hi'); setShowLangMenu(false); }}
                  className={`w-full text-left px-4 py-2 text-sm ${language === 'hi' ? 'text-primary-600 font-semibold bg-primary-50 dark:bg-primary-950/30' : 'text-gray-700 dark:text-gray-300'} hover:bg-gray-50 dark:hover:bg-gray-800`}
                >
                  हिन्दी (Hindi)
                </button>
                <button
                  onClick={() => { setLanguage('mr'); setShowLangMenu(false); }}
                  className={`w-full text-left px-4 py-2 text-sm ${language === 'mr' ? 'text-primary-600 font-semibold bg-primary-50 dark:bg-primary-950/30' : 'text-gray-700 dark:text-gray-300'} hover:bg-gray-50 dark:hover:bg-gray-800`}
                >
                  मराठी (Marathi)
                </button>
              </div>
            )}
          </div>

          {/* Theme Toggler */}
          <button
            onClick={toggleTheme}
            className="p-2 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors duration-150"
            aria-label="Toggle Theme"
          >
            {theme === 'light' ? <Moon size={20} className="text-earth-500" /> : <Sun size={20} className="text-amber-500" />}
          </button>

          {/* Notifications Dropdown */}
          {isAuthenticated && (
            <div className="relative">
              <button
                onClick={() => { setShowNotifMenu(!showNotifMenu); setShowLangMenu(false); }}
                className="p-2 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors duration-150 relative"
                aria-label="Notifications"
              >
                <Bell size={20} className="text-primary-500" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-red-500 text-[10px] font-bold text-white rounded-full flex items-center justify-center animate-pulse">
                    {unreadCount}
                  </span>
                )}
              </button>

              {showNotifMenu && (
                <div className="absolute right-[-50px] sm:right-0 mt-2 w-80 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl shadow-xl py-3 z-50 max-h-96 overflow-y-auto">
                  <div className="px-4 pb-2 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center">
                    <span className="font-bold text-sm text-gray-800 dark:text-gray-200">{t('activeReminders')}</span>
                    {unreadCount > 0 && <span className="text-xs bg-primary-100 dark:bg-primary-900/40 text-primary-600 px-2 py-0.5 rounded-full font-semibold">{unreadCount} New</span>}
                  </div>
                  
                  {notifications.length === 0 ? (
                    <div className="px-4 py-4 text-center text-xs text-gray-500 dark:text-gray-400">
                      No notifications available.
                    </div>
                  ) : (
                    <div className="divide-y divide-gray-50 dark:divide-gray-800/50">
                      {notifications.map((notif) => (
                        <div 
                          key={notif._id} 
                          onClick={() => markAsRead(notif._id)}
                          className={`px-4 py-2.5 text-xs text-left cursor-pointer transition-colors duration-150 hover:bg-gray-50 dark:hover:bg-gray-800/30 ${!notif.isRead ? 'bg-primary-50/30 dark:bg-primary-950/10 font-medium' : ''}`}
                        >
                          <p className="text-gray-700 dark:text-gray-300">{notif.message}</p>
                          <span className="text-[10px] text-gray-400 dark:text-gray-500 block mt-1">
                            {new Date(notif.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Profile & Logout (Desktop Only) */}
          {isAuthenticated ? (
            <div className="flex items-center space-x-1 pl-2 border-l border-gray-200 dark:border-gray-800">
              <span className="hidden lg:inline text-xs font-semibold text-gray-700 dark:text-gray-300 mr-2 max-w-24 truncate">
                {user?.name}
              </span>
              <Link 
                to="/profile" 
                className="p-2 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors duration-150"
                title={t('profile')}
              >
                <User size={18} className="text-earth-500" />
              </Link>
              <button
                onClick={handleLogout}
                className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl transition-colors duration-150"
                title={t('logout')}
              >
                <LogOut size={18} />
              </button>
            </div>
          ) : (
            <div className="flex items-center space-x-2 pl-2">
              <Link 
                to="/login" 
                className="px-3 py-1.5 text-sm text-gray-600 dark:text-gray-300 hover:text-primary-600 font-medium"
              >
                {t('login')}
              </Link>
              <Link 
                to="/register" 
                className="px-4 py-1.5 text-sm text-white bg-primary-600 hover:bg-primary-700 font-semibold rounded-xl transition-all duration-200 shadow-sm"
              >
                {t('register')}
              </Link>
            </div>
          )}
          
        </div>
      </div>
    </header>
  );
}
