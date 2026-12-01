import { createContext, useContext } from 'react'

const AuthContext = createContext(null)

export const useAuth = () => useContext(AuthContext)

export const AuthProvider = ({ children }) => {
  const user = { full_name: 'Admin User', role: 'MANAGER' }

  const value = {
    user,
    loading: false,
    login: () => {},
    logout: () => {},
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
