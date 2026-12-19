import api from './api';

export const organizationService = {
  async getAllForAdmin() {
    const { data } = await api.get('/admin/organizations');
    return data;
  },
  async approveOrganization(id, remarks) {
    const { data } = await api.put(`/admin/organizations/${id}/approve`, { remarks });
    return data;
  },
  async rejectOrganization(id, remarks) {
    const { data } = await api.put(`/admin/organizations/${id}/reject`, { remarks });
    return data;
  },
  async getAllUsersForAdmin() {
    const { data } = await api.get('/admin/users');
    return data;
  },
  async getProfile() {
    const { data } = await api.get('/organizations/profile');
    return data;
  },
  async updateProfile(payload) {
    const { data } = await api.put('/organizations/profile', payload);
    return data;
  },
};
