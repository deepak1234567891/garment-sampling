import api from './api'

export const samplingService = {
  getAll: (params) => api.get('/sampling/', { params }),
  
  getById: (id) => api.get(`/sampling/${id}`),
  
  create: (data) => api.post('/sampling/', data),
  
  update: (id, data) => api.put(`/sampling/${id}`, data),
  
  delete: (id) => api.delete(`/sampling/${id}`),
}
