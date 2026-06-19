import { useEffect } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { isTokenExpired } from '../../utils/jwtUtils'
import PropTypes from 'prop-types'

export default function PrivateRoute({ children, roles }) {
  const { isAuthenticated, hasRole, logout } = useAuth()
  const location = useLocation()

  // Lee localStorage directamente para detectar tokens eliminados desde DevTools
  const storedToken = localStorage.getItem('karma_token')
  const tokenAusente = !storedToken || isTokenExpired(storedToken)

  // Si hay discrepancia (estado dice autenticado pero storage no tiene token), limpiar contexto
  useEffect(() => {
    if (tokenAusente && isAuthenticated) {
      logout()
    }
  }, [tokenAusente, isAuthenticated, logout])

  if (tokenAusente || !isAuthenticated) {
    return <Navigate to="/" state={{ from: location }} replace />
  }

  if (roles && roles.length > 0 && !hasRole(roles)) {
    return <Navigate to="/" replace />
  }

  return children
}

PrivateRoute.propTypes = {
  children: PropTypes.node.isRequired,
  roles: PropTypes.arrayOf(PropTypes.string)
}
