import api from './axiosConfig'

export const agendar = (data) => api.post('/sesiones/', data)
export const getMisSesiones = () => api.get('/sesiones/mis-sesiones')
export const getMisPacientes = () => api.get('/sesiones/mis-pacientes')
export const updateSesion = (id, data) => api.put(`/sesiones/${id}`, data)
export const cancelarSesion = (id) => api.put(`/sesiones/${id}/cancelar`)
export const getAllSesiones = () => api.get('/sesiones/')
export const cambiarEspecialista = (id, data) => api.put(`/sesiones/${id}/cambiar-especialista`, data)
