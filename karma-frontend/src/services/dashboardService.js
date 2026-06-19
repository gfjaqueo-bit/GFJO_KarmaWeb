import api from './axiosConfig'

export const getEstadisticasEspecialista = (anio = 0) => api.get('/dashboard/especialista/estadisticas', { params: { anio } })
export const getEstadisticasAdmin = () => api.get('/dashboard/admin/estadisticas')

// Gráficos del dashboard admin (con selector de año)
// GET /dashboard/admin/ingresos?anio={year}
// Response: { ingresosPorMes: [{ nombreMes, ingresos }] }
export const getIngresosAdmin = (anio = 0) => api.get('/dashboard/admin/ingresos', { params: { anio } })

// GET /dashboard/admin/sesiones?anio={year}
// Response: { sesionesPorMes: [{ nombreMes, agendadas, completadas, canceladas }] }
export const getSesionesAdmin = (anio = 0) => api.get('/dashboard/admin/sesiones', { params: { anio } })

// GET /dashboard/admin/especialistas-ranking?anio={year}
// Response: { top3: ["Nombre A", "Nombre B", "Nombre C"], datos: [{ nombreMes, "Nombre A": 12, "Nombre B": 8, "Nombre C": 5 }] }
export const getTopEspecialistasAdmin = (anio = 0) => api.get('/dashboard/admin/especialistas-ranking', { params: { anio } })

// GET /dashboard/admin/servicios?anio={year}
// Response: { agendadasPorMes: [{ nombreMes, cantidades: { "Servicio X": 10 } }], completadasPorMes: [...] }
export const getServiciosAdmin = (anio = 0) => api.get('/dashboard/admin/servicios', { params: { anio } })
