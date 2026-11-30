import api from './api'

export const merchantService = {
  getAll: (params) => api.get('/merchants/', { params }),
  
  getById: (id) => api.get(`/merchants/${id}`),
  
  create: (data) => api.post('/merchants/', data),
  
  update: (id, data) => api.put(`/merchants/${id}`, data),
  
  delete: (id) => api.delete(`/merchants/${id}`),
}
