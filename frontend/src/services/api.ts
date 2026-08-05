import axios from 'axios';
import { AuthResponse, DashboardData, AdminStats, ModelInfo, PredictionRecord } from '../types';

const API_URL = import.meta.env.VITE_API_URL || '/api';

export const apiClient = axios.create({
  baseURL: API_URL,
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      const refreshToken = localStorage.getItem('refresh_token');
      if (refreshToken) {
        try {
          const res = await axios.post(`${API_URL}/auth/refresh/`, { refresh: refreshToken });
          localStorage.setItem('access_token', res.data.access);
          originalRequest.headers.Authorization = `Bearer ${res.data.access}`;
          return apiClient(originalRequest);
        } catch (refreshErr) {
          localStorage.removeItem('access_token');
          localStorage.removeItem('refresh_token');
          localStorage.removeItem('user');
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(error);
  }
);

// Auth Services
export const authService = {
  login: async (credentials: any): Promise<AuthResponse> => {
    const res = await apiClient.post('/auth/login/', credentials);
    return res.data;
  },
  register: async (data: any): Promise<AuthResponse> => {
    const res = await apiClient.post('/auth/register/', data);
    return res.data;
  },
  getMe: async () => {
    const res = await apiClient.get('/auth/me/');
    return res.data;
  },
};

// ML & Prediction Services
export const predictionService = {
  predict: async (imageFile: File): Promise<PredictionRecord> => {
    const formData = new FormData();
    formData.append('image', imageFile);
    const res = await apiClient.post('/predict/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  },
  getHistory: async (params?: { search?: string; class?: string; all?: boolean }): Promise<PredictionRecord[]> => {
    const res = await apiClient.get('/history/', { params });
    return res.data;
  },
  getDetail: async (id: number): Promise<PredictionRecord> => {
    const res = await apiClient.get(`/history/${id}/`);
    return res.data;
  },
  deleteRecord: async (id: number): Promise<{ message: string }> => {
    const res = await apiClient.delete(`/history/${id}/`);
    return res.data;
  },
  getDashboard: async (all?: boolean): Promise<DashboardData> => {
    const res = await apiClient.get('/dashboard/', { params: { all } });
    return res.data;
  },
  getModelInfo: async (): Promise<ModelInfo> => {
    const res = await apiClient.get('/model-info/');
    return res.data;
  },
  getAdminStats: async (): Promise<AdminStats> => {
    const res = await apiClient.get('/admin/stats/');
    return res.data;
  },
  downloadPDF: (id: number) => {
    window.open(`${API_URL}/reports/${id}/pdf/`, '_blank');
  },
  exportCSV: () => {
    window.open(`${API_URL}/admin/export-csv/`, '_blank');
  },
};
