import api from './api'

export const samplingRecordNewService = {
  getAll: (params) => api.get('/sampling-records-new/', { params }),
  
  getById: (id) => api.get(`/sampling-records-new/${id}`),
  
  create: (data) => api.post('/sampling-records-new/', data),
  
  update: (id, data) => api.put(`/sampling-records-new/${id}`, data),
  
  delete: (id) => api.delete(`/sampling-records-new/${id}`),
  
  loadItemsFromIndent: (recordId, indentId) => api.post(`/sampling-records-new/${recordId}/load-items/${indentId}`),
  
  // Item endpoints
  addItem: (recordId, data) => api.post(`/sampling-records-new/${recordId}/items`, data),
  
  updateItem: (itemId, data) => api.put(`/sampling-records-new/items/${itemId}`, data),
  
  deleteItem: (itemId) => api.delete(`/sampling-records-new/items/${itemId}`),
}
