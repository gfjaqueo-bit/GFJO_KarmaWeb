import api from './axiosConfig'

export const crearFicha = (data) => api.post('/fichas/', data)
export const getFicha = (id) => api.get(`/fichas/${id}`)
export const getFichaPaciente = (rut) => api.get(`/fichas/paciente/${rut}`)
export const updateFicha = (id, data) => api.put(`/fichas/${id}`, data)

export const agregarNota = (id, data) => api.post(`/fichas/${id}/notas`, data)
export const getNotas = (id) => api.get(`/fichas/${id}/notas`)

export const agregarEvaluacion = (id, data) => api.post(`/fichas/${id}/evaluaciones`, data)
export const getEvaluaciones = (id) => api.get(`/fichas/${id}/evaluaciones`)
