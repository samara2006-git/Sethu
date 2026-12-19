import api from './api';

export const resourceService = {
  async getAll() {
    const { data } = await api.get('/resources');
    return data;
  },
  async getAvailable(filters?: { resourceType?: string; organizationId?: string | number }) {
    const { data } = await api.get('/resources/available', { params: filters });
    return data;
  },
  async create(payload: Record<string, any>) {
    const { data } = await api.post('/resources', payload);
    return data;
  },
  async update(id: number, payload: Record<string, any>) {
    const { data } = await api.put(`/resources/${id}`, payload);
    return data;
  },
  async getVehicles(id: number) {
    const { data } = await api.get(`/resources/${id}/vehicles`);
    return data;
  },
  async remove(id: number) {
    await api.delete(`/resources/${id}`);
  },
};
