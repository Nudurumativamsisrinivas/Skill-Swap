import api from './api';

export const userService = {
  getMyProfile: () => api.get('/users/profile'),
  getUserById: (id) => api.get(`/users/${id}`),

  getCommunityMembers: (page = 0, size = 20) => api.get('/users', { params: { page, size } }),
  getTeachersForSkill: (skillId) => api.get(`/users/skills/${skillId}/teachers`),
  updateProfile: (data) => api.put('/users/profile', data),


  uploadAvatar: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/users/profile/avatar', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
  getMySkills: () => api.get('/users/me/skills'),
  addMySkill: (skillData) => api.post('/users/me/skills', skillData),
  removeMySkill: (userSkillId) => api.delete(`/users/me/skills/${userSkillId}`),
};
