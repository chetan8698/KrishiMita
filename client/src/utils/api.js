const BASE_URL = 'http://localhost:5000/api';

/**
 * Fetch wrapper that injects authentication token and handles responses
 */
async function request(endpoint, options = {}) {
  const url = `${BASE_URL}${endpoint}`;
  
  // Get token from localStorage
  const token = localStorage.getItem('krishimitra_token');
  
  const headers = {
    ...options.headers
  };
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  // Handle normal JSON payloads vs FormData (used for file uploads)
  if (options.body && !(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(options.body);
  }

  const config = {
    ...options,
    headers
  };

  try {
    const response = await fetch(url, config);
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Something went wrong');
    }
    
    return data;
  } catch (error) {
    console.error(`API Request Error [${endpoint}]:`, error.message);
    throw error;
  }
}

export const api = {
  // Authentication
  auth: {
    register: (userData) => request('/auth/register', { method: 'POST', body: userData }),
    login: (credentials) => request('/auth/login', { method: 'POST', body: credentials }),
    getMe: () => request('/auth/me', { method: 'GET' })
  },
  
  // Crops Recommendation
  crops: {
    getAll: () => request('/crops', { method: 'GET' }),
    recommend: (inputs) => request('/crops/recommend', { method: 'POST', body: inputs }),
    getDetail: (id) => request(`/crops/${id}`, { method: 'GET' })
  },
  
  // Farming Calendar
  calendar: {
    selectCrop: (cropId, sowingDate) => request('/calendar/select', { method: 'POST', body: { cropId, sowingDate } }),
    get: () => request('/calendar', { method: 'GET' }),
    toggleTask: (taskId) => request(`/calendar/${taskId}`, { method: 'PUT' }),
    getNotifications: () => request('/calendar/notifications', { method: 'GET' }),
    readNotification: (id) => request(`/calendar/notifications/${id}/read`, { method: 'PUT' })
  },
  
  // Weather Intelligence
  weather: {
    getReport: () => request('/weather', { method: 'GET' })
  },
  
  // Crop Diseases detection
  diseases: {
    detect: (formData) => request('/diseases/detect', { method: 'POST', body: formData }), // FormData for file uploads
    getHistory: () => request('/diseases/history', { method: 'GET' })
  },
  
  // Voice Assistant
  voice: {
    chat: (userQuery, language) => request('/voice/chat', { method: 'POST', body: { userQuery, language } }),
    getHistory: () => request('/voice/history', { method: 'GET' })
  },
  
  // Historical analytics
  analytics: {
    getDashboard: () => request('/analytics', { method: 'GET' })
  },
  
  // Profile settings
  profile: {
    update: (profileData) => request('/profile/update', { method: 'PUT', body: profileData })
  }
};
