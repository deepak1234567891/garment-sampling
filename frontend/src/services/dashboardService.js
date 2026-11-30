import api from './api'

export const dashboardService = {
  getSummary: () => api.get('/dashboard/summary'),
  
  getMonthly: () => api.get('/dashboard/monthly'),
  
  getMerchantWise: () => api.get('/dashboard/merchant-wise'),
  
  getBuyerWise: () => api.get('/dashboard/buyer-wise'),
  
  getStatusWise: () => api.get('/dashboard/status-wise'),
}
