import api from './axiosConfig'

export const getPaises = () => api.get('/ubicacion/paises')
export const getRegiones = (idPais) => api.get(`/ubicacion/paises/${idPais}/regiones`)
export const getCiudades = (idRegion) => api.get(`/ubicacion/regiones/${idRegion}/ciudades`)
export const getComunas = (idCiudad) => api.get(`/ubicacion/ciudades/${idCiudad}/comunas`)

export const getDireccionesUsuario = (rut) => api.get(`/ubicacion/usuarios/${rut}/direcciones`)
export const addDireccion = (rut, data) => api.post(`/ubicacion/usuarios/${rut}/direcciones`, data)
export const deleteDireccion = (id) => api.delete(`/ubicacion/direcciones/${id}`)
