import api from './axiosConfig'

export const getAll = () => api.get('/servicios')
export const getAllAdmin = () => api.get('/servicios/all')
export const createServicio = (data) => api.post('/servicios', data)
export const updateServicio = (id, data) => api.put(`/servicios/${id}`, data)
export const deleteServicio = (id) => api.delete(`/servicios/${id}`)
export const activarServicio = (id) => api.patch(`/servicios/${id}/activar`)
