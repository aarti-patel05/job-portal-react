import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import api from '../services/api'

const AuthContext = createContext(null)

const readStoredUser = () => {
  try {
    const raw = localStorage.getItem('user')
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem('token'))
  const [user, setUser] = useState(() => readStoredUser())

  const login = useCallback((newToken, newUser) => {
    localStorage.setItem('token', newToken)
    localStorage.setItem('user', JSON.stringify(newUser))
    setToken(newToken)
    setUser(newUser)
  }, [])

  const updateUser = useCallback((updatedUser) => {
    localStorage.setItem('user', JSON.stringify(updatedUser))
    setUser(updatedUser)
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setToken(null)
    setUser(null)
  }, [])

  useEffect(() => {
    if (!token) return

    let ignore = false
    api
      .get('/auth/me')
      .then((res) => {
        if (!ignore && res.data?.user) {
          localStorage.setItem('user', JSON.stringify(res.data.user))
          setUser(res.data.user)
        }
      })
      .catch(() => {
        // Interceptor handles 401/403 token expiration
      })

    return () => {
      ignore = true
    }
  }, [token])

  useEffect(() => {
    const handleExpired = () => {
      setToken(null)
      setUser(null)
    }

    const handleStorage = (event) => {
      if (event.key === 'token') {
        setToken(event.newValue)
      }
      if (event.key === 'user') {
        setUser(readStoredUser())
      }
    }

    window.addEventListener('auth:expired', handleExpired)
    window.addEventListener('storage', handleStorage)

    return () => {
      window.removeEventListener('auth:expired', handleExpired)
      window.removeEventListener('storage', handleStorage)
    }
  }, [])

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        isAuthenticated: Boolean(token),
        login,
        updateUser,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider')
  }
  return ctx
}
