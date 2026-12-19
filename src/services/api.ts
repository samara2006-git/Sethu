import axios from 'axios';
import { handlePreviewRequest } from './previewBackendEngine';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

let authTokenInMemory: string | null = null;
let backendMode: 'remote' | 'preview' = 'remote';

export function setAuthToken(token: string | null) {
  authTokenInMemory = token;
}

export function getBackendMode(): 'remote' | 'preview' {
  return backendMode;
}

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 2500,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  if (authTokenInMemory) {
    config.headers.Authorization = `Bearer ${authTokenInMemory}`;
  }
  return config;
});

// If Spring Boot backend is not running locally in the cloud sandbox,
// route cleanly through the in-memory academic preview adapter.
api.interceptors.response.use(
  (response) => {
    backendMode = 'remote';
    return response;
  },
  async (error) => {
    const isNetworkUnavailable = !error.response && (error.code === 'ERR_NETWORK' || error.code === 'ECONNABORTED' || error.message?.includes('Network Error'));
    if (isNetworkUnavailable && error.config) {
      backendMode = 'preview';
      const data = await handlePreviewRequest(error.config);
      return { data, status: 200, statusText: 'OK', headers: {}, config: error.config };
    }
    return Promise.reject(error);
  }
);

export default api;
