import api from './axiosConfig'

export const getMe = () => api.get('/usuarios/me')
export const updateMe = (data) => api.put('/usuarios/me', data)
export const updateContactoEmergencia = (data) => api.put('/usuarios/me/contacto-emergencia', data)
export const getAllUsuarios = () => api.get('/usuarios/')
export const getUsuarioByRut = (rut) => api.get(`/usuarios/${rut}`)
export const updateUsuarioByAdmin = (rut, data) => api.put(`/usuarios/${rut}`, data)
export const deleteUsuario = (rut) => api.delete(`/usuarios/${rut}`)
export const getRoles = () => api.get('/roles')
export const toggleEstadoCuenta = (rut) => api.patch(`/usuarios/${rut}/toggle-estado`)
export const resetPassword = (rut, data) => api.put(`/usuarios/${rut}/reset-password`, data)
export const uploadFotoPaciente = (rut, file) => {
  const formData = new FormData()
  formData.append('file', file)
  return api.post(`/usuarios/${rut}/foto`, formData, { headers: { 'Content-Type': 'multipart/form-data' } })
}
export const getEstadosCiviles = () => api.get('/lookup/estados-civiles')
export const getSexoBiologico = () => api.get('/lookup/sexo-biologico')
export const getGenero = () => api.get('/lookup/genero')
