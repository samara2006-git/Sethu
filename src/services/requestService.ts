import api from './api';

export const requestService = {
  async create(payload: Record<string, any>) {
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
  async markUnderReview(id: number, remarks?: string) {
    const { data } = await api.put(`/requests/${id}/under-review`, { remarks });
    return data;
  },
  async verify(id: number, remarks?: string) {
    const { data } = await api.post(`/field-coordinator/requests/${id}/verify`, { remarks });
    return data;
  },
  async reject(id: number, reason: string) {
    const { data } = await api.put(`/requests/${id}/reject`, { reason });
    return data;
  },
};
