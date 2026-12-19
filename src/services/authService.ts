import api, { setAuthToken } from './api';
import type { UserSession } from './previewBackendEngine';

export const authService = {
  async login(email: string, password: string): Promise<UserSession> {
    const { data } = await api.post('/auth/login', { email, password });
    setAuthToken(data.token);
    return data;
  },
  async register(payload: Record<string, any>) {
    const { data } = await api.post('/auth/register', payload);
    return data;
  },
  async verifyEmail(tokenOrEmail: string) {
    const { data } = await api.post('/auth/verify-email', { token: tokenOrEmail, email: tokenOrEmail });
    return data;
  },
  async me(): Promise<UserSession> {
    const { data } = await api.get('/auth/me');
    return data;
  },
  logout() {
    setAuthToken(null);
  },
};
