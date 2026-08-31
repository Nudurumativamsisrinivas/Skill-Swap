import api from './api';

export const chatService = {
  getUserChats: () => api.get('/chats'),
  getChatMessages: (chatId, page = 0, size = 50) => api.get(`/chats/${chatId}/messages`, { params: { page, size } }),
  sendMessage: (chatId, content) => api.post(`/chats/${chatId}/messages`, { content }),
};
