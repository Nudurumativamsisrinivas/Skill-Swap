import api from './api';

export const swapService = {
  createSwapRequest: (data) => api.post('/swaps', data),
  getIncomingRequests: (page = 0, size = 10) => api.get('/swaps/incoming', { params: { page, size } }),
  getOutgoingRequests: (page = 0, size = 10) => api.get('/swaps/outgoing', { params: { page, size } }),
  acceptRequest: (id) => api.put(`/swaps/${id}/accept`),
  rejectRequest: (id) => api.put(`/swaps/${id}/reject`),
  cancelRequest: (id) => api.put(`/swaps/${id}/cancel`),
  completeRequest: (id) => api.put(`/swaps/${id}/complete`),
};
