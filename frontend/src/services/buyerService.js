import api from './api'

export const buyerService = {
  getAll: (params) => api.get('/buyers/', { params }),
  
  getById: (id) => api.get(`/buyers/${id}`),
  
  getByMerchant: (merchantId) => api.get('/buyers/', { params: { merchant_id: merchantId } }),
  
  create: (data) => api.post('/buyers/', data),
  
  update: (id, data) => api.put(`/buyers/${id}`, data),
  
  delete: (id) => api.delete(`/buyers/${id}`),
}
