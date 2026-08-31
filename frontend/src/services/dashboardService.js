import api from './api';

export const dashboardService = {
  getUserDashboard: () => api.get('/dashboard/user'),
  getAdminDashboard: () => api.get('/admin/dashboard'),
  getAllUsers: (page = 0, size = 15) => api.get('/admin/users', { params: { page, size } }),
  toggleUserBlock: (userId, isBlocked) => api.put(`/admin/users/${userId}/block`, null, { params: { isBlocked } }),
};
