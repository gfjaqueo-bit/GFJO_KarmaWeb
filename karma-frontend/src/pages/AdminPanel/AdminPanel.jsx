import { useState, useEffect, useCallback } from 'react'
import {
  getEstadisticasAdmin,
  getIngresosAdmin,
  getSesionesAdmin,
  getTopEspecialistasAdmin,
  getServiciosAdmin
} from '../../services/dashboardService'
import { Link } from 'react-router-dom'
import { toast } from 'react-toastify'
import {
  ResponsiveContainer, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend
} from 'recharts'
import '../../styles/admin.scss'

const COLORES_ESTADO    = { Agendadas: '#4E7D9E', Completadas: '#6B8F71', Canceladas: '#C0392B' }
const COLORES_PODIO     = ['#C9A227', '#A8A9AD', '#CD7F32']
const COLORES_SERVICIO  = ['#6B8F71', '#C4956A', '#7A6E68', '#4E7D9E', '#A07850', '#8B5E8B', '#5E8B8B']
const anioActual        = new Date().getFullYear()

const CATEGORIAS = [
  {
    titulo: 'Gestión de Usuarios',
    icono: '👥',
    accesos: [
      { label: 'Pacientes',      desc: 'Gestionar cuentas de pacientes',      to: '/admin/usuarios',     icon: '🧑' },
      { label: 'Especialistas',  desc: 'Gestionar cuentas de especialistas',  to: '/admin/especialistas', icon: '🧑‍⚕️' }
    ]
  },
  {
    titulo: 'Gestión de Servicios',
    icono: '🗂️',
    accesos: [
      { label: 'Servicios',          desc: 'Crear y editar tipos de servicio',      to: '/admin/servicios',          icon: '🗂️' },
      { label: 'Vincular servicios', desc: 'Asignar servicios a especialistas',     to: '/admin/vincular-servicios', icon: '🔗' }
    ]
  },
  {
    titulo: 'Gestión de Atenciones',
    icono: '📅',
    accesos: [
      { label: 'Sesiones', desc: 'Ver y gestionar todas las sesiones', to: '/admin/sesiones', icon: '📅' }
    ]
  },
  {
    titulo: 'Gestión de Página Web',
    icono: '🌐',
    accesos: []
  }
]

function YearNav({ anio, onAnterior, onSiguiente }) {
  return (
    <div className="admin-panel__year-nav">
      <button onClick={onAnterior} aria-label="Año anterior">&#8249;</button>
      <span>{anio}</span>
      <button onClick={onSiguiente} aria-label="Año siguiente">&#8250;</button>
    </div>
  )
}

function ChartIngresosAdmin({ anio }) {
  const [data, setData]       = useState(null)
  const [loading, setLoading] = useState(true)

  const cargar = useCallback(() => {
    setLoading(true)
    getIngresosAdmin(anio)
      .then((r) => setData(r.data))
      .catch(() => toast.error('Error al cargar ingresos del centro'))
      .finally(() => setLoading(false))
  }, [anio])

  useEffect(() => { cargar() }, [cargar])

  const chartData = (data?.ingresosPorMes || []).map((m) => ({
    nombreMes: m.nombreMes,
    Ingresos:  Number(m.ingresos ?? 0)
  }))

  return (
    <div className="admin-panel__chart-card admin-panel__chart-card--full">
      <h3>Ingresos totales del centro (CLP)</h3>
      {loading ? (
        <div className="loading-container" style={{ minHeight: 260 }}><div className="spinner" /></div>
      ) : (
        <ResponsiveContainer width="100%" height={260}>
          <LineChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#D4C9BC" />
            <XAxis dataKey="nombreMes" tick={{ fontSize: 11, fill: '#7A6E68' }} />
            <YAxis tick={{ fontSize: 11, fill: '#7A6E68' }} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
            <Tooltip formatter={(v) => `$${Number(v).toLocaleString('es-CL')}`} />
            <Legend />
            <Line type="monotone" dataKey="Ingresos" stroke="#C4956A" strokeWidth={2} dot={{ r: 4 }} />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}

function ChartSesionesAdmin({ anio }) {
  const [data, setData]       = useState(null)
  const [loading, setLoading] = useState(true)

  const cargar = useCallback(() => {
    setLoading(true)
    getSesionesAdmin(anio)
      .then((r) => setData(r.data))
      .catch(() => toast.error('Error al cargar sesiones'))
      .finally(() => setLoading(false))
  }, [anio])

  useEffect(() => { cargar() }, [cargar])

  const chartData = (data?.sesionesPorMes || []).map((m) => ({
    nombreMes:  m.nombreMes,
    Agendadas:  m.agendadas  ?? 0,
    Completadas: m.completadas ?? 0,
    Canceladas: m.canceladas ?? 0
  }))

  return (
    <div className="admin-panel__chart-card admin-panel__chart-card--full">
      <h3>Sesiones por estado</h3>
      {loading ? (
        <div className="loading-container" style={{ minHeight: 280 }}><div className="spinner" /></div>
      ) : (
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#D4C9BC" />
            <XAxis dataKey="nombreMes" tick={{ fontSize: 11, fill: '#7A6E68' }} />
            <YAxis tick={{ fontSize: 11, fill: '#7A6E68' }} allowDecimals={false} />
            <Tooltip />
            <Legend />
            {Object.entries(COLORES_ESTADO).map(([key, color]) => (
              <Bar key={key} dataKey={key} fill={color} radius={[4, 4, 0, 0]} stackId="a" />
            ))}
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}

function ChartTopEspecialistas({ anio }) {
  const [data, setData]       = useState(null)
  const [loading, setLoading] = useState(true)

  const cargar = useCallback(() => {
    setLoading(true)
    getTopEspecialistasAdmin(anio)
      .then((r) => setData(r.data))
      .catch(() => toast.error('Error al cargar ranking de especialistas'))
      .finally(() => setLoading(false))
  }, [anio])

  useEffect(() => { cargar() }, [cargar])

  const top3      = data?.top3  || []
  const chartData = data?.datos || []

  return (
    <div className="admin-panel__chart-card admin-panel__chart-card--full">
      <h3>Top 3 especialistas con más atenciones</h3>
      {loading ? (
        <div className="loading-container" style={{ minHeight: 280 }}><div className="spinner" /></div>
      ) : top3.length === 0 ? (
        <p className="admin-panel__chart-empty">Sin datos de especialistas en {anio}</p>
      ) : (
        <>
          <div className="admin-panel__podio-legend">
            {top3.map((nombre, i) => (
              <div key={nombre} className="admin-panel__podio-item">
                <span className="admin-panel__podio-badge" data-pos={i + 1}>{i + 1}°</span>
                <span>{nombre}</span>
              </div>
            ))}
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#D4C9BC" />
              <XAxis dataKey="nombreMes" tick={{ fontSize: 11, fill: '#7A6E68' }} />
              <YAxis tick={{ fontSize: 11, fill: '#7A6E68' }} allowDecimals={false} />
              <Tooltip />
              <Legend />
              {top3.map((nombre, i) => (
                <Bar key={nombre} dataKey={nombre} fill={COLORES_PODIO[i]} radius={[4, 4, 0, 0]} />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </>
      )}
    </div>
  )
}

function ChartServiciosAdmin({ anio }) {
  const [data, setData]       = useState(null)
  const [loading, setLoading] = useState(true)
  const [modo, setModo]       = useState('agendadas')

  const cargar = useCallback(() => {
    setLoading(true)
    getServiciosAdmin(anio)
      .then((r) => setData(r.data))
      .catch(() => toast.error('Error al cargar datos de servicios'))
      .finally(() => setLoading(false))
  }, [anio])

  useEffect(() => { cargar() }, [cargar])

  const rawData  = (modo === 'agendadas' ? data?.agendadasPorMes : data?.completadasPorMes) || []
  const servicios = [...new Set(rawData.flatMap((m) => Object.keys(m.cantidades || {})))]

  const chartData = rawData.map((m) => {
    const entry = { nombreMes: m.nombreMes }
    servicios.forEach((s) => { entry[s] = m.cantidades?.[s] ?? 0 })
    return entry
  })

  return (
    <div className="admin-panel__chart-card admin-panel__chart-card--full">
      <div className="admin-panel__chart-header">
        <h3>Servicios más solicitados</h3>
        <div className="admin-panel__chart-tabs">
          <button
            className={`admin-panel__chart-tab${modo === 'agendadas' ? ' admin-panel__chart-tab--active' : ''}`}
            onClick={() => setModo('agendadas')}
          >Agendadas</button>
          <button
            className={`admin-panel__chart-tab${modo === 'completadas' ? ' admin-panel__chart-tab--active' : ''}`}
            onClick={() => setModo('completadas')}
          >Completadas</button>
        </div>
      </div>
      {loading ? (
        <div className="loading-container" style={{ minHeight: 280 }}><div className="spinner" /></div>
      ) : servicios.length === 0 ? (
        <p className="admin-panel__chart-empty">Sin sesiones registradas en {anio}</p>
      ) : (
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#D4C9BC" />
            <XAxis dataKey="nombreMes" tick={{ fontSize: 11, fill: '#7A6E68' }} />
            <YAxis tick={{ fontSize: 11, fill: '#7A6E68' }} allowDecimals={false} />
            <Tooltip />
            <Legend />
            {servicios.map((s, i) => (
              <Bar key={s} dataKey={s} fill={COLORES_SERVICIO[i % COLORES_SERVICIO.length]} radius={[4, 4, 0, 0]} stackId="a" />
            ))}
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}

export default function AdminPanel() {
  const [data, setData]       = useState(null)
  const [loading, setLoading] = useState(true)

  const [anioIngresos,      setAnioIngresos]      = useState(anioActual)
  const [anioSesiones,      setAnioSesiones]      = useState(anioActual)
  const [anioEspecialistas, setAnioEspecialistas] = useState(anioActual)
  const [anioServicios,     setAnioServicios]     = useState(anioActual)

  useEffect(() => {
    getEstadisticasAdmin()
      .then((r) => setData(r.data))
      .catch(() => toast.error('Error al cargar estadísticas'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <main className="page-content">
      <div className="admin-panel section">
        <div className="container">
          <h1 className="section-title">Panel <span>Admin</span></h1>

          {/* KPIs */}
          {loading ? (
            <div className="loading-container"><div className="spinner" /></div>
          ) : data && (
            <div className="admin-panel__kpis">
              {[
                { label: 'Usuarios totales',  value: data.totalUsuarios        ?? 0 },
                { label: 'Especialistas',     value: data.totalEspecialistas   ?? 0 },
                { label: 'Sesiones este mes', value: data.totalSesionesEsteMes ?? 0 },
                { label: 'Ingresos este mes', value: `$${Number(data.ingresosEsteMes ?? 0).toLocaleString('es-CL')}` }
              ].map((kpi) => (
                <div key={kpi.label} className="admin-panel__kpi">
                  <span className="admin-panel__kpi-label">{kpi.label}</span>
                  <span className="admin-panel__kpi-value">{kpi.value}</span>
                </div>
              ))}
            </div>
          )}

          {/* Sección de gráficos */}
          <section className="admin-panel__dashboard">
            <h2 className="admin-panel__section-title">Estadísticas del Centro</h2>

            <div className="admin-panel__charts-grid">
              <div className="admin-panel__chart-wrapper">
                <ChartIngresosAdmin anio={anioIngresos} />
                <YearNav
                  anio={anioIngresos}
                  onAnterior={() => setAnioIngresos((a) => a - 1)}
                  onSiguiente={() => setAnioIngresos((a) => a + 1)}
                />
              </div>

              <div className="admin-panel__chart-wrapper">
                <ChartSesionesAdmin anio={anioSesiones} />
                <YearNav
                  anio={anioSesiones}
                  onAnterior={() => setAnioSesiones((a) => a - 1)}
                  onSiguiente={() => setAnioSesiones((a) => a + 1)}
                />
              </div>

              <div className="admin-panel__chart-wrapper">
                <ChartTopEspecialistas anio={anioEspecialistas} />
                <YearNav
                  anio={anioEspecialistas}
                  onAnterior={() => setAnioEspecialistas((a) => a - 1)}
                  onSiguiente={() => setAnioEspecialistas((a) => a + 1)}
                />
              </div>

              <div className="admin-panel__chart-wrapper">
                <ChartServiciosAdmin anio={anioServicios} />
                <YearNav
                  anio={anioServicios}
                  onAnterior={() => setAnioServicios((a) => a - 1)}
                  onSiguiente={() => setAnioServicios((a) => a + 1)}
                />
              </div>
            </div>
          </section>

          {/* Módulos de administración por categoría */}
          <section className="admin-panel__modulos">
            <h2 className="admin-panel__section-title">Módulos de Administración</h2>
            <div className="admin-panel__categorias">
              {CATEGORIAS.map((cat) => (
                <div key={cat.titulo} className="admin-panel__categoria">
                  <div className="admin-panel__categoria-header">
                    <span className="admin-panel__categoria-icono">{cat.icono}</span>
                    <h3 className="admin-panel__categoria-titulo">{cat.titulo}</h3>
                  </div>
                  <div className="admin-panel__categoria-cards">
                    {cat.accesos.length === 0 ? (
                      <p className="admin-panel__categoria-empty">Próximamente</p>
                    ) : (
                      cat.accesos.map((a) => (
                        <Link key={a.to} to={a.to} className="admin-panel__acceso-card">
                          <span className="admin-panel__acceso-icon">{a.icon}</span>
                          <div>
                            <h4>{a.label}</h4>
                            <p>{a.desc}</p>
                          </div>
                        </Link>
                      ))
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </main>
  )
}
