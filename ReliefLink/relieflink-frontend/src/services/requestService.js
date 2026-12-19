import api from './api';

export const requestService = {
  async create(payload) {
    const { data } = await api.post('/requests', payload);
    return data;
  },
  async getMyRequests() {
    const { data } = await api.get('/requests/my-requests');
    return data;
  },
  async getAreaRequests() {
    const { data } = await api.get('/requests/area');
    return data;
  },
  async markUnderReview(id, remarks) {
    const { data } = await api.put(`/requests/${id}/under-review`, { remarks });
    return data;
  },
  async verify(id, remarks) {
    const { data } = await api.post(`/field-coordinator/requests/${id}/verify`, { remarks });
    return data;
  },
  async reject(id, reason) {
    const { data } = await api.put(`/requests/${id}/reject`, { reason });
    return data;
  },
};
