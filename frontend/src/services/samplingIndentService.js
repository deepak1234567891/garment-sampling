import api from './api'

export const samplingIndentService = {
  getAll: (params) => api.get('/sampling-indents/', { params }),
  
  getById: (id) => api.get(`/sampling-indents/${id}`),
  
  create: (data) => api.post('/sampling-indents/', data),
  
  update: (id, data) => api.put(`/sampling-indents/${id}`, data),
  
  delete: (id) => api.delete(`/sampling-indents/${id}`),
  
  // Item endpoints
  addItem: (indentId, data) => api.post(`/sampling-indents/${indentId}/items`, data),
  
  updateItem: (itemId, data) => api.put(`/sampling-indents/items/${itemId}`, data),
  
  deleteItem: (itemId) => api.delete(`/sampling-indents/items/${itemId}`),
}
