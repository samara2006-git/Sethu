import api from './api';

export const resourceService = {
  async getAll() {
    const { data } = await api.get('/resources');
    return data;
  },
  async getAvailable(filters) {
    const { data } = await api.get('/resources/available', { params: filters });
    return data;
  },
  async create(payload) {
    const { data } = await api.post('/resources', payload);
    return data;
  },
  async update(id, payload) {
    const { data } = await api.put(`/resources/${id}`, payload);
    return data;
  },
  async getVehicles(id) {
    const { data } = await api.get(`/resources/${id}/vehicles`);
    return data;
  },
  async remove(id) {
    await api.delete(`/resources/${id}`);
  },
};
