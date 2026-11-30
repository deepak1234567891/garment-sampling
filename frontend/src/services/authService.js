import axios from 'axios'

const API_URL = 'https://garment-sampling-1.onrender.com'

export const authService = {
  login: (username, password) => {
    const formData = new URLSearchParams()
    formData.append('username', username)
    formData.append('password', password)
    return axios.post(`${API_URL}/auth/login`, formData, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    })
  },

  register: (userData) => axios.post(`${API_URL}/auth/register`, userData),

  getMe: () => {
    const token = localStorage.getItem('token')
    return axios.get(`${API_URL}/auth/me`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
  },
}
