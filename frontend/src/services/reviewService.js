import api from './api';

export const reviewService = {
  submitReview: (swapRequestId, rating, comment) => api.post('/reviews', { swapRequestId, rating, comment }),
  getUserReviews: (userId) => api.get(`/reviews/users/${userId}`),
};
