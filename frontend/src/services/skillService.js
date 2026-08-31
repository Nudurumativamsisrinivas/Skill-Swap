import api from './api';

export const skillService = {
  getCategories: () => api.get('/categories'),
  searchSkills: (categoryId, search, page = 0, size = 12) => {
    const params = { page, size };
    if (categoryId) params.categoryId = categoryId;
    if (search) params.search = search;
    return api.get('/skills', { params });
  },
  createSkill: (data) => api.post('/skills', data),
};
