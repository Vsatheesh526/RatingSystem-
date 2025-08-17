const API_BASE_URL = 'http://localhost:3001/api';

// Get auth token from localStorage
const getAuthToken = () => {
  return localStorage.getItem('authToken');
};

// Set auth token in localStorage
const setAuthToken = (token: string) => {
  localStorage.setItem('authToken', token);
};

// Remove auth token from localStorage
const removeAuthToken = () => {
  localStorage.removeItem('authToken');
};

// API request helper
const apiRequest = async (endpoint: string, options: RequestInit = {}) => {
  const token = getAuthToken();
  
  const config: RequestInit = {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
    ...options,
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
  
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Network error' }));
    throw new Error(error.error || 'Request failed');
  }

  return response.json();
};

// Auth API
export const authAPI = {
  login: async (email: string, password: string) => {
    const response = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    
    if (response.token) {
      setAuthToken(response.token);
    }
    
    return response;
  },

  signup: async (userData: { name: string; email: string; address: string; password: string }) => {
    const response = await apiRequest('/auth/signup', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
    
    if (response.token) {
      setAuthToken(response.token);
    }
    
    return response;
  },

  logout: () => {
    removeAuthToken();
  },

  getCurrentUser: async () => {
    return apiRequest('/auth/me');
  },
};

// Users API
export const usersAPI = {
  getAll: async () => {
    return apiRequest('/users');
  },

  create: async (userData: { name: string; email: string; address: string; role: string }) => {
    return apiRequest('/users', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  },

  updatePassword: async (currentPassword: string, newPassword: string) => {
    return apiRequest('/users/password', {
      method: 'PUT',
      body: JSON.stringify({ currentPassword, newPassword }),
    });
  },
};

// Stores API
export const storesAPI = {
  getAll: async () => {
    return apiRequest('/stores');
  },

  getAllForAdmin: async () => {
    return apiRequest('/stores/admin');
  },

  getAllForOwner: async () => {
    return apiRequest('/stores/owner');
  },

  create: async (storeData: { name: string; email: string; address: string }) => {
    return apiRequest('/stores', {
      method: 'POST',
      body: JSON.stringify(storeData),
    });
  },

  createForOwner: async (storeData: { name: string; email: string; address: string }) => {
    return apiRequest('/stores/owner', {
      method: 'POST',
      body: JSON.stringify(storeData),
    });
  },

  getRatings: async (storeId: string) => {
    return apiRequest(`/stores/${storeId}/ratings`);
  },
};

// Ratings API
export const ratingsAPI = {
  submit: async (storeId: string, rating: number, comment?: string) => {
    return apiRequest('/ratings', {
      method: 'POST',
      body: JSON.stringify({ storeId, rating, comment }),
    });
  },

  getMyRatings: async () => {
    return apiRequest('/ratings/my-ratings');
  },
};

// Dashboard API
export const dashboardAPI = {
  getAdminStats: async () => {
    return apiRequest('/dashboard/admin/stats');
  },

  getStoreOwnerStats: async () => {
    return apiRequest('/dashboard/store-owner/stats');
  },
};

export { getAuthToken, setAuthToken, removeAuthToken };