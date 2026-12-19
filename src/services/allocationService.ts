import api from './api';

export const allocationService = {
  async create(payload: {
    needId: number;
    offerId: number;
    allocatedQuantity: number;
    allocatedRegion: string;
    remarks?: string;
    volunteerId?: number;
    operatorName?: string;
    vehicleType?: string;
    vehicleCapacity?: string;
    vehicleIds?: number[];
  }) {
    const { data } = await api.post('/allocations', payload);
    return data;
  },
  async getAll() {
    const { data } = await api.get('/allocations');
    return data;
  },
  async getAidNeeds() {
    const { data } = await api.get('/aid-needs');
    return data;
  },
  async getApprovedAidNeeds() {
    const { data } = await api.get('/aid-needs/approved');
    return data;
  },
};
