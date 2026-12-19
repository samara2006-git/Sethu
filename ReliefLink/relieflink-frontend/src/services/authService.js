import api, { setAuthToken } from './api';

export const authService = {
  async login(email, password) {
    const { data } = await api.post('/auth/login', { email, password });
    setAuthToken(data.token);
    return data;
  },
  async register(payload) {
    const { data } = await api.post('/auth/register', payload);
    return data;
  },
  async verifyEmail(tokenOrEmail) {
    const { data } = await api.post('/auth/verify-email', { token: tokenOrEmail, email: tokenOrEmail });
    return data;
  },
  async me() {
    const { data } = await api.get('/auth/me');
    return data;
  },
  logout() {
    setAuthToken(null);
  },
};
