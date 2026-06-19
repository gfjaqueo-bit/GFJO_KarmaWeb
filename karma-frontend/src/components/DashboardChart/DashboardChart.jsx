import {
  ResponsiveContainer, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend
} from 'recharts'
import PropTypes from 'prop-types'

export default function DashboardChart({ data, tipo = 'bar', titulo, dataKey = 'valor', color = '#6B8F71' }) {
  const formatTooltip = (value) =>
    tipo === 'ingresos'
      ? `$${Number(value).toLocaleString('es-CL')}`
      : value

  return (
    <div>
      {titulo && <h4 style={{ marginBottom: 16, fontSize: '1rem', color: '#7A6E68' }}>{titulo}</h4>}
      <ResponsiveContainer width="100%" height={260}>
        {tipo === 'bar' ? (
          <BarChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#D4C9BC" />
            <XAxis dataKey="nombreMes" tick={{ fontSize: 11, fill: '#7A6E68' }} />
            <YAxis tick={{ fontSize: 11, fill: '#7A6E68' }} />
            <Tooltip formatter={formatTooltip} />
            <Bar dataKey={dataKey} fill={color} radius={[4, 4, 0, 0]} />
          </BarChart>
        ) : (
          <LineChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#D4C9BC" />
            <XAxis dataKey="nombreMes" tick={{ fontSize: 11, fill: '#7A6E68' }} />
            <YAxis tick={{ fontSize: 11, fill: '#7A6E68' }} />
            <Tooltip formatter={formatTooltip} />
            <Legend />
            <Line type="monotone" dataKey={dataKey} stroke={color} strokeWidth={2} dot={{ r: 4 }} />
          </LineChart>
        )}
      </ResponsiveContainer>
    </div>
  )
}

DashboardChart.propTypes = {
  data: PropTypes.array.isRequired,
  tipo: PropTypes.oneOf(['bar', 'line', 'ingresos']),
  titulo: PropTypes.string,
  dataKey: PropTypes.string,
  color: PropTypes.string
}
