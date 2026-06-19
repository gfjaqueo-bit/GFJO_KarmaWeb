import api from './axiosConfig'

export const getCatalogo = () => api.get('/patologias/')

export const getPatologiasPaciente = (rut) => api.get(`/patologias/pacientes/${rut}`)
export const asignarPatologia = (rut, data) => api.post(`/patologias/pacientes/${rut}`, data)
export const quitarPatologia = (rut, idPatologia) => api.delete(`/patologias/pacientes/${rut}/${idPatologia}`)
