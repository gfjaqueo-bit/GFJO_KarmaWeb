import { useState, useEffect, useCallback } from 'react'
import { getEstadisticasEspecialista } from '../../services/dashboardService'
import { toast } from 'react-toastify'
import dayjs from 'dayjs'
import 'dayjs/locale/es'
dayjs.locale('es')
import {
  ResponsiveContainer, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend
} from 'recharts'
import '../../styles/dashboard.scss'

const COLORES_SERVICIO  = ['#6B8F71', '#C4956A', '#7A6E68', '#4E7D9E', '#A07850', '#8B5E8B', '#5E8B8B']
const COLORES_COBERTURA = { FONASA: '#4E7D9E', ISAPRE: '#6B8F71', PARTICULAR: '#C4956A' }

function YearNav({ anio, onAnterior, onSiguiente }) {
  return (
    <div className="dashboard__year-nav">
      <button onClick={onAnterior} aria-label="Año anterior">&#8249;</button>
      <span>{anio}</span>
      <button onClick={onSiguiente} aria-label="Año siguiente">&#8250;</button>
    </div>
  )
}

function ChartPacientes({ anio }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  const cargar = useCallback(() => {
    setLoading(true)
    getEstadisticasEspecialista(anio)
      .then((r) => setData(r.data))
      .catch(() => toast.error('Error al cargar datos de pacientes'))
      .finally(() => setLoading(false))
  }, [anio])

  useEffect(() => { cargar() }, [cargar])

  const chartData = data?.pacientesPorMes || []

  return (
    <div className="dashboard__chart-card">
      <h3>Pacientes por mes</h3>
      {loading ? (
        <div className="loading-container" style={{ minHeight: 260 }}><div className="spinner" /></div>
      ) : (
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#D4C9BC" />
            <XAxis dataKey="nombreMes" tick={{ fontSize: 11, fill: '#7A6E68' }} />
            <YAxis tick={{ fontSize: 11, fill: '#7A6E68' }} allowDecimals={false} />
            <Tooltip />
            <Bar dataKey="cantidad" fill="#6B8F71" radius={[4, 4, 0, 0]} name="Pacientes" />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}

function ChartIngresos({ anio }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  const cargar = useCallback(() => {
    setLoading(true)
    getEstadisticasEspecialista(anio)
      .then((r) => setData(r.data))
      .catch(() => toast.error('Error al cargar datos de ingresos'))
      .finally(() => setLoading(false))
  }, [anio])

  useEffect(() => { cargar() }, [cargar])

  const chartData = (data?.ingresosPorMes || []).map((m) => ({
    nombreMes: m.nombreMes,
    Ingresos: Number(m.ingresos ?? 0)
  }))

  return (
    <div className="dashboard__chart-card">
      <h3>Ingresos por mes (CLP)</h3>
      {loading ? (
        <div className="loading-container" style={{ minHeight: 260 }}><div className="spinner" /></div>
      ) : (
        <ResponsiveContainer width="100%" height={260}>
          <LineChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#D4C9BC" />
            <XAxis dataKey="nombreMes" tick={{ fontSize: 11, fill: '#7A6E68' }} />
            <YAxis tick={{ fontSize: 11, fill: '#7A6E68' }} />
            <Tooltip formatter={(v) => `$${Number(v).toLocaleString('es-CL')}`} />
            <Legend />
            <Line type="monotone" dataKey="Ingresos" stroke="#C4956A" strokeWidth={2} dot={{ r: 4 }} />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}

function ChartIngresosPorCobertura({ anio }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  const cargar = useCallback(() => {
    setLoading(true)
    getEstadisticasEspecialista(anio)
      .then((r) => setData(r.data))
      .catch(() => toast.error('Error al cargar datos por tipo de salud'))
      .finally(() => setLoading(false))
  }, [anio])

  useEffect(() => { cargar() }, [cargar])

  const rawData = data?.ingresosPorCobertura || []
  const coberturas = ['FONASA', 'ISAPRE', 'PARTICULAR']

  const chartData = rawData.map((m) => {
    const entry = { nombreMes: m.nombreMes }
    coberturas.forEach((c) => { entry[c] = Number(m.ingresos?.[c] ?? 0) })
    return entry
  })

  const hayDatos = chartData.some((m) => coberturas.some((c) => m[c] > 0))

  return (
    <div className="dashboard__chart-card dashboard__chart-card--full">
      <h3>Ingresos por tipo de salud (CLP)</h3>
      {loading ? (
        <div className="loading-container" style={{ minHeight: 280 }}><div className="spinner" /></div>
      ) : !hayDatos ? (
        <p style={{ color: '#7A6E68', fontSize: '0.9rem', textAlign: 'center', paddingTop: '80px' }}>
          Sin sesiones completadas registradas en {anio}
        </p>
      ) : (
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#D4C9BC" />
            <XAxis dataKey="nombreMes" tick={{ fontSize: 11, fill: '#7A6E68' }} />
            <YAxis tick={{ fontSize: 11, fill: '#7A6E68' }} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
            <Tooltip formatter={(v) => `$${Number(v).toLocaleString('es-CL')}`} />
            <Legend />
            {coberturas.map((c) => (
              <Bar key={c} dataKey={c} fill={COLORES_COBERTURA[c]} radius={[4, 4, 0, 0]} stackId="a" name={c.charAt(0) + c.slice(1).toLowerCase()} />
            ))}
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}

function ChartSesionesPorServicio({ anio }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  const cargar = useCallback(() => {
    setLoading(true)
    getEstadisticasEspecialista(anio)
      .then((r) => setData(r.data))
      .catch(() => toast.error('Error al cargar datos por servicio'))
      .finally(() => setLoading(false))
  }, [anio])

  useEffect(() => { cargar() }, [cargar])

  const rawData = data?.sesionesPorServicio || []
  const servicios = [...new Set(rawData.flatMap((m) => Object.keys(m.cantidades || {})))]

  const chartData = rawData.map((m) => {
    const entry = { nombreMes: m.nombreMes }
    servicios.forEach((s) => { entry[s] = m.cantidades?.[s] ?? 0 })
    return entry
  })

  return (
    <div className="dashboard__chart-card dashboard__chart-card--full">
      <h3>Sesiones por tipo de servicio</h3>
      {loading ? (
        <div className="loading-container" style={{ minHeight: 280 }}><div className="spinner" /></div>
      ) : servicios.length === 0 ? (
        <p style={{ color: '#7A6E68', fontSize: '0.9rem', textAlign: 'center', paddingTop: '80px' }}>
          Sin sesiones registradas en {anio}
        </p>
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

export default function Dashboard() {
  const [kpis, setKpis] = useState(null)
  const [loadingKpis, setLoadingKpis] = useState(true)

  const anioActual = dayjs().year()
  const mesActualLabel = dayjs().format('MMMM') // e.g. "junio"
  const [anioPacientes,  setAnioPacientes]  = useState(anioActual)
  const [anioIngresos,   setAnioIngresos]   = useState(anioActual)
  const [anioServicios,  setAnioServicios]  = useState(anioActual)
  const [anioCobertura,  setAnioCobertura]  = useState(anioActual)

  useEffect(() => {
    getEstadisticasEspecialista(0)
      .then((r) => setKpis(r.data))
      .catch(() => toast.error('Error al cargar el dashboard'))
      .finally(() => setLoadingKpis(false))
  }, [])

  const KPIS = kpis ? [
    { label: 'Sesiones este mes', value: kpis.sesionesEsteMes ?? 0 },
    { label: 'Ingresos este mes', value: `$${Number(kpis.ingresosEsteMes ?? 0).toLocaleString('es-CL')}` },
    { label: `Pacientes mes de ${mesActualLabel}`, value: kpis.pacientesEsteMes ?? 0 },
    { label: `Ingresos totales ${anioActual}`, value: `$${Number(kpis.totalIngresos ?? 0).toLocaleString('es-CL')}` }
  ] : []

  return (
    <main className="page-content">
      <div className="dashboard section">
        <div className="container">
          <h1 className="section-title">Mi <span>Dashboard</span></h1>

          {loadingKpis ? (
            <div className="loading-container"><div className="spinner" /></div>
          ) : (
            <div className="dashboard__kpis">
              {KPIS.map((kpi) => (
                <div key={kpi.label} className="dashboard__kpi">
                  <span className="dashboard__kpi-label">{kpi.label}</span>
                  <span className="dashboard__kpi-value">{kpi.value}</span>
                </div>
              ))}
            </div>
          )}

          <div className="dashboard__charts">
            <div className="dashboard__chart-wrapper">
              <ChartPacientes anio={anioPacientes} />
              <YearNav
                anio={anioPacientes}
                onAnterior={() => setAnioPacientes((a) => a - 1)}
                onSiguiente={() => setAnioPacientes((a) => a + 1)}
              />
            </div>
            <div className="dashboard__chart-wrapper">
              <ChartIngresos anio={anioIngresos} />
              <YearNav
                anio={anioIngresos}
                onAnterior={() => setAnioIngresos((a) => a - 1)}
                onSiguiente={() => setAnioIngresos((a) => a + 1)}
              />
            </div>
          </div>

          <div className="dashboard__chart-wrapper dashboard__chart-wrapper--full">
            <ChartSesionesPorServicio anio={anioServicios} />
            <YearNav
              anio={anioServicios}
              onAnterior={() => setAnioServicios((a) => a - 1)}
              onSiguiente={() => setAnioServicios((a) => a + 1)}
            />
          </div>

          <div className="dashboard__chart-wrapper dashboard__chart-wrapper--full">
            <ChartIngresosPorCobertura anio={anioCobertura} />
            <YearNav
              anio={anioCobertura}
              onAnterior={() => setAnioCobertura((a) => a - 1)}
              onSiguiente={() => setAnioCobertura((a) => a + 1)}
            />
          </div>
        </div>
      </div>
    </main>
  )
}
