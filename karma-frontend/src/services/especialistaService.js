import api from './axiosConfig'

export const getAll = () => api.get('/especialistas/')
export const getAllAdmin = () => api.get('/especialistas/admin')
export const getById = (id) => api.get(`/especialistas/${id}`)
export const updatePerfil = (id, data) => api.put(`/especialistas/${id}`, data)
export const addServicio = (id, data) => api.post(`/especialistas/${id}/servicios`, data)
export const removeServicio = (id, esId) => api.delete(`/especialistas/${id}/servicios/${esId}`)
export const addRedSocial = (id, data) => api.post(`/especialistas/${id}/redes`, data)
export const removeRedSocial = (redId) => api.delete(`/especialistas/redes/${redId}`)
export const updateTarifa = (id, data) => api.put(`/especialistas/${id}/tarifa`, data)
export const setServiciosBulk = (id, servicioIds) => api.put(`/especialistas/${id}/servicios-bulk`, servicioIds)
export const getMiPerfil = () => api.get('/especialistas/mi-perfil')
export const updateMiPerfil = (data) => api.put('/especialistas/mi-perfil', data)
export const solicitarCambio = (tipo, detalle) =>
  api.post(`/especialistas/solicitar-cambio?tipo=${encodeURIComponent(tipo)}`, detalle, {
    headers: { 'Content-Type': 'text/plain' }
  })

export const uploadFoto = (id, file) => {
  const formData = new FormData()
  formData.append('file', file)
  return api.post(`/especialistas/${id}/foto`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
}
