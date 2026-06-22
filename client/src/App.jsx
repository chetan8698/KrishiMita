import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

// Components
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';

// Pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import Dashboard from './pages/Dashboard';
import CropRecommendation from './pages/CropRecommendation';
import CropReport from './pages/CropReport';
import DiseaseDetection from './pages/DiseaseDetection';
import VoiceAssistant from './pages/VoiceAssistant';
import SmartCalendar from './pages/SmartCalendar';
import WeatherDashboard from './pages/WeatherDashboard';
import HistoricalRecords from './pages/HistoricalRecords';
import ProfilePage from './pages/ProfilePage';

// Protected Route Wrapper
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950">
        <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

export default function App() {
  const { isAuthenticated } = useAuth();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const toggleMobileSidebar = () => {
    setMobileSidebarOpen(!mobileSidebarOpen);
  };

  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100 transition-colors duration-200">
        
        {/* Global Navigation Header */}
        <Navbar toggleMobileSidebar={toggleMobileSidebar} />

        <div className="flex-1 flex flex-row min-h-0 relative">
          
          {/* Sidebar drawer (Visible when logged in) */}
          {isAuthenticated && (
            <Sidebar isOpen={mobileSidebarOpen} toggleSidebar={toggleMobileSidebar} />
          )}

          {/* Main Content Workspace */}
          <main className="flex-1 overflow-y-auto w-full min-h-0">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <LandingPage />} />
              <Route path="/login" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <LoginPage />} />
              <Route path="/register" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <RegisterPage />} />

              {/* Protected Member Routes */}
              <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
              <Route path="/recommend" element={<ProtectedRoute><CropRecommendation /></ProtectedRoute>} />
              <Route path="/report" element={<ProtectedRoute><CropReport /></ProtectedRoute>} />
              <Route path="/disease" element={<ProtectedRoute><DiseaseDetection /></ProtectedRoute>} />
              <Route path="/voice" element={<ProtectedRoute><VoiceAssistant /></ProtectedRoute>} />
              <Route path="/calendar" element={<ProtectedRoute><SmartCalendar /></ProtectedRoute>} />
              <Route path="/weather" element={<ProtectedRoute><WeatherDashboard /></ProtectedRoute>} />
              <Route path="/history" element={<ProtectedRoute><HistoricalRecords /></ProtectedRoute>} />
              <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />

              {/* Catch-all Wildcard Redirect */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>

        </div>
      </div>
    </BrowserRouter>
  );
}
