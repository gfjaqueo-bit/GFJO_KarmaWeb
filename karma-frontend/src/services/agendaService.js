import api from './axiosConfig'

export const getServerTime = () => api.get('/util/server-time')

export const getBloquesByEspecialista = (id) => api.get(`/bloques/especialista/${id}`)
export const getMisBloques = () => api.get('/bloques/mis-bloques')
export const createBloque = (data) => api.post('/bloques/', data)
export const createBloqueLote = (data) => api.post('/bloques/lote', data)
export const updateBloque = (id, data) => api.put(`/bloques/${id}`, data)
export const deleteBloque = (id) => api.delete(`/bloques/${id}`)
export const getEspecialistasDisponibles = (fecha, horario) => {
  const params = {}
  if (fecha) params.fecha = fecha
  if (horario) params.horario = horario
  return api.get('/bloques/especialistas-disponibles', { params })
}
