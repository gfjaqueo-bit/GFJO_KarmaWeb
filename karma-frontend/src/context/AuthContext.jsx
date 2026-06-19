import { createContext, useState, useCallback, useEffect } from 'react'
import PropTypes from 'prop-types'
import { isTokenExpired } from '../utils/jwtUtils'

export const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => {
    const stored = localStorage.getItem('karma_token')
    if (stored && isTokenExpired(stored)) {
      localStorage.removeItem('karma_token')
      localStorage.removeItem('karma_user')
      return null
    }
    return stored
  })
  const [usuario, setUsuario] = useState(() => {
    const storedToken = localStorage.getItem('karma_token')
    if (!storedToken || isTokenExpired(storedToken)) return null
    const stored = localStorage.getItem('karma_user')
    return stored ? JSON.parse(stored) : null
  })

  // Sincroniza el estado con localStorage: detecta token eliminado o expirado
  useEffect(() => {
    const syncAuth = () => {
      const stored = localStorage.getItem('karma_token')
      if (!stored || isTokenExpired(stored)) {
        localStorage.removeItem('karma_token')
        localStorage.removeItem('karma_user')
        setToken(null)
        setUsuario(null)
      }
    }

    // Cuando el usuario vuelve al tab (ej: venía de DevTools)
    const onVisibility = () => {
      if (document.visibilityState === 'visible') syncAuth()
    }

    // Cambios de localStorage desde otras pestañas o DevTools
    window.addEventListener('storage', syncAuth)
    document.addEventListener('visibilitychange', onVisibility)
    // Revisión periódica como respaldo (cada 60 s)
    const interval = setInterval(syncAuth, 60_000)

    return () => {
      window.removeEventListener('storage', syncAuth)
      document.removeEventListener('visibilitychange', onVisibility)
      clearInterval(interval)
    }
  }, [])

  const login = useCallback((newToken, userData) => {
    localStorage.setItem('karma_token', newToken)
    localStorage.setItem('karma_user', JSON.stringify(userData))
    setToken(newToken)
    setUsuario(userData)
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('karma_token')
    localStorage.removeItem('karma_user')
    setToken(null)
    setUsuario(null)
  }, [])

  const isAuthenticated = !!token && !!usuario

  const hasRole = useCallback((rol) => {
    if (!usuario) return false
    if (Array.isArray(rol)) return rol.includes(usuario.rol)
    return usuario.rol === rol
  }, [usuario])

  return (
    <AuthContext.Provider value={{ token, usuario, login, logout, isAuthenticated, hasRole }}>
      {children}
    </AuthContext.Provider>
  )
}

AuthProvider.propTypes = {
  children: PropTypes.node.isRequired
}
