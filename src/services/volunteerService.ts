import api from './api';

export const volunteerService = {
  async getDashboard() {
    const { data } = await api.get('/volunteer/dashboard');
    return data;
  },
  async getMyTasks() {
    const { data } = await api.get('/volunteer/tasks');
    return data;
  },
  async acceptTask(id: number) {
    const { data } = await api.put(`/volunteer/tasks/${id}/accept`);
    return data;
  },
  async getDirectory() {
    const { data } = await api.get('/volunteer/directory');
    return data;
  },
  async getAllDispatchTasks() {
    const { data } = await api.get('/dispatch-tasks');
    return data;
  },
  async createDispatchTask(payload: { allocationId: number; volunteerId: number; deliveryLocation: string; assignedQuantity: number; notes?: string }) {
    const { data } = await api.post('/dispatch-tasks', payload);
    return data;
  },
  async updateTaskStatus(id: number, status: string, remarks?: string) {
    const { data } = await api.put(`/dispatch-tasks/${id}/status`, { status, remarks });
    return data;
  },
  async recordVehicleReturn(id: number, payload?: { returnLocation?: string; remarks?: string }) {
    const { data } = await api.put(`/dispatch-tasks/${id}/return`, payload || {});
    return data;
  },
  async submitAcknowledgement(payload: {
    taskId: number;
    recipientName: string;
    remarks?: string;
    completionStatus?: string;
    deliveredQuantity?: number;
    vehicleReturned?: boolean;
    vehicleReturnStatus?: string;
    returnLocation?: string;
  }) {
    const { data } = await api.post('/delivery-acknowledgements', payload);
    return data;
  },
  async getAcknowledgements() {
    const { data } = await api.get('/delivery-acknowledgements');
    return data;
  },
};
