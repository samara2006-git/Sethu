import api from './api';

export const coordinatorService = {
  // Field Coordinator
  async getFieldDashboard() {
    const { data } = await api.get('/field-coordinator/dashboard');
    return data;
  },
  async getFieldUsers() {
    const { data } = await api.get('/field-coordinator/users');
    return data;
  },
  async getFieldRequests() {
    const { data } = await api.get('/field-coordinator/requests');
    return data;
  },
  async getFieldAvailableResources() {
    const { data } = await api.get('/field-coordinator/available-resources');
    return data;
  },
  async escalate(payload: { requestIds: number[]; consolidatedDescription?: string; remarks?: string }) {
    const { data } = await api.post('/field-coordinator/escalate', payload);
    return data;
  },

  // Main Coordinator
  async getMainDashboard() {
    const { data } = await api.get('/main-coordinator/dashboard');
    return data;
  },
  async getFieldCoordinators() {
    const { data } = await api.get('/main-coordinator/field-coordinators');
    return data;
  },
  async getEscalatedRequests() {
    const { data } = await api.get('/main-coordinator/escalated-requests');
    return data;
  },
  async getVerifiedRequests() {
    const { data } = await api.get('/main-coordinator/verified-requests');
    return data;
  },
  async getAidNeeds() {
    const { data } = await api.get('/main-coordinator/aid-needs');
    return data;
  },
  async getApprovedAidNeeds() {
    const { data } = await api.get('/main-coordinator/aid-needs/approved');
    return data;
  },
  async getMainResources(filters?: { resourceType?: string; organizationId?: string | number; onlyAvailable?: boolean }) {
    const { data } = await api.get('/main-coordinator/resources', { params: filters });
    return data;
  },
  async decideAidNeed(needId: number, status: 'APPROVED' | 'REJECTED', remarks?: string) {
    const { data } = await api.post('/main-coordinator/aid-needs/approve', { needId, status, remarks });
    return data;
  },
  async approveRequest(requestId: number, remarks?: string) {
    const { data } = await api.post(`/main-coordinator/requests/${requestId}/approve`, { remarks });
    return data;
  },
  async rejectRequest(requestId: number, reason: string) {
    const { data } = await api.post(`/main-coordinator/requests/${requestId}/reject`, { reason, remarks: reason });
    return data;
  },
};
