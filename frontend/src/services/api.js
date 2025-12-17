import axios from 'axios';
import { pushApiLog } from './apiLog.js';

const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

export const api = axios.create({
  baseURL: API_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  try {
    const params = config.params ? `?${new URLSearchParams(config.params).toString()}` : '';
    const url = `${config.baseURL || ''}${config.url}${params}`;
    const method = (config.method || 'GET').toUpperCase();
    console.log('[API REQUEST]', method, url);
    pushApiLog({ type: 'request', method, url });
  } catch (_) {}
  return config;
});

api.interceptors.response.use(
  (response) => {
    try {
      const cfg = response.config || {};
      const params = cfg.params ? `?${new URLSearchParams(cfg.params).toString()}` : '';
      const url = `${cfg.baseURL || ''}${cfg.url}${params}`;
      const method = (cfg.method || 'GET').toUpperCase();
      console.log('[API RESPONSE]', method, url, response.status);
      pushApiLog({ type: 'response', method, url, status: response.status });
    } catch (_) {}
    return response;
  },
  (error) => {
    try {
      const cfg = error.config || {};
      const params = cfg.params ? `?${new URLSearchParams(cfg.params).toString()}` : '';
      const url = `${cfg.baseURL || ''}${cfg.url || ''}${params}`;
      const method = (cfg.method || 'GET').toUpperCase();
      const status = error.response?.status;
      console.log('[API ERROR]', method, url, status || '');
      pushApiLog({ type: 'error', method, url, status });
    } catch (_) {}
    return Promise.reject(error);
  }
);

export const JobsAPI = {
  search: async (query, page = 1, num_pages = 1) => {
    const res = await api.get(`/jobs/search`, { params: { q: query, page, num_pages } });
    return res.data;
  },
  matchPublic: async (resumeText, jobs, top_k = 10, location) => {
    const res = await api.post(`/jobs/match-public`, { resumeText, jobs, top_k, location });
    return res.data;
  },
  match: async (jobs, top_k = 10, resumeText, location) => {
    // uses auth token; backend will use latest uploaded resume for user
    const body = { jobs, top_k };
    if (resumeText && resumeText.length > 0) body.resumeText = resumeText;
    if (location && location.length > 0) body.location = location;
    const res = await api.post(`/jobs/match`, body);
    return res.data;
  }
};
