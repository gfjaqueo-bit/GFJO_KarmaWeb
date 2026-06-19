import {
  RiHeartLine, RiTeamLine, RiParentLine, RiLeafLine,
  RiMindMap, RiEmotionLine, RiUserHeartLine, RiStarLine
} from 'react-icons/ri'
import PropTypes from 'prop-types'
import './ServicioCard.scss'

const iconMap = {
  familia:   RiTeamLine,
  pareja:    RiHeartLine,
  adopcion:  RiParentLine,
  crianza:   RiLeafLine,
  ciclos:    RiMindMap,
  bienestar: RiEmotionLine,
  default:   RiUserHeartLine,
}

function getIcon(iconKey) {
  if (!iconKey) return RiStarLine
  const key = iconKey.toLowerCase()
  return Object.entries(iconMap).find(([k]) => key.includes(k))?.[1] || iconMap.default
}

function esEmoji(str) {
  if (!str) return false
  for (let i = 0; i < str.length; i++) {
    if (str.charCodeAt(i) > 127) return true
  }
  return false
}

export default function ServicioCard({ servicio }) {
  const { nombre, descripcion, duracionMinutos, icono } = servicio

  return (
    <div className="servicio-card">
      <div className="servicio-card__icon">
        {esEmoji(icono)
          ? <span style={{ fontSize: '1.8rem', lineHeight: 1 }}>{icono}</span>
          : (() => { const Icon = getIcon(icono || nombre); return <Icon /> })()
        }
      </div>
      <h3 className="servicio-card__nombre">{nombre}</h3>
      <p className="servicio-card__desc">{descripcion}</p>
      {duracionMinutos && (
        <p className="servicio-card__duracion">⏱ {duracionMinutos} minutos</p>
      )}
    </div>
  )
}

ServicioCard.propTypes = {
  servicio: PropTypes.shape({
    id: PropTypes.number,
    nombre: PropTypes.string.isRequired,
    descripcion: PropTypes.string,
    duracionMinutos: PropTypes.number,
    icono: PropTypes.string
  }).isRequired
}
