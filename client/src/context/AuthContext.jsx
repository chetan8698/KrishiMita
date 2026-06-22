import React, { createContext, useState, useEffect, useContext } from 'react';
import { api } from '../utils/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Load user profile on startup if token exists
  useEffect(() => {
    const loadUser = async () => {
      const token = localStorage.getItem('krishimitra_token');
      if (token) {
        try {
          const res = await api.auth.getMe();
          if (res.success) {
            setUser(res.user);
            setIsAuthenticated(true);
          } else {
            localStorage.removeItem('krishimitra_token');
          }
        } catch (err) {
          console.error('Failed to load user profile on boot:', err.message);
          localStorage.removeItem('krishimitra_token');
        }
      }
      setLoading(false);
    };

    loadUser();
  }, []);

  // Register farmer
  const register = async (userData) => {
    setLoading(true);
    try {
      const res = await api.auth.register(userData);
      if (res.success && res.token) {
        localStorage.setItem('krishimitra_token', res.token);
        setUser(res.user);
        setIsAuthenticated(true);
        return { success: true };
      }
      return { success: false, message: 'Registration failed' };
    } catch (err) {
      console.error('Registration Error:', err.message);
      return { success: false, message: err.message };
    } finally {
      setLoading(false);
    }
  };

  // Login farmer
  const login = async (mobileNumber, password) => {
    setLoading(true);
    try {
      const res = await api.auth.login({ mobileNumber, password });
      if (res.success && res.token) {
        localStorage.setItem('krishimitra_token', res.token);
        setUser(res.user);
        setIsAuthenticated(true);
        return { success: true };
      }
      return { success: false, message: 'Authentication failed' };
    } catch (err) {
      console.error('Login Error:', err.message);
      return { success: false, message: err.message };
    } finally {
      setLoading(false);
    }
  };

  // Logout farmer
  const logout = () => {
    localStorage.removeItem('krishimitra_token');
    setUser(null);
    setIsAuthenticated(false);
  };

  // Update profile
  const updateProfile = async (profileData) => {
    try {
      const res = await api.profile.update(profileData);
      if (res.success) {
        setUser(res.user);
        return { success: true };
      }
      return { success: false, message: 'Failed to update profile' };
    } catch (err) {
      console.error('Update Profile Error:', err.message);
      return { success: false, message: err.message };
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, isAuthenticated, register, login, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
