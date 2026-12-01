import { createContext, useContext, useState, useEffect } from 'react'
import axios from 'axios'

const AuthContext = createContext(null)

export const useAuth = () => useContext(AuthContext)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState({ full_name: 'Admin User', role: 'MANAGER' })
  const [loading, setLoading] = useState(false)

  const login = async (username, password) => {
    try {
      const response = await axios.get('https://garment-sampling-1.onrender.com/auth/test-login', {
        params: { username, password }
      })
      console.log('Login response:', response.data)
      if (response.data.success) {
        localStorage.setItem('token', response.data.access_token)
        return response.data
      } else {
        throw new Error(response.data.error || 'Login failed')
      }
    } catch (error) {
      console.error('Login error:', error)
      throw error
    }
  }

  const logout = () => {
    localStorage.removeItem('token')
    setUser({ full_name: 'Admin User', role: 'MANAGER' })
  }

  const value = {
    user,
    loading,
    login,
    logout,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
