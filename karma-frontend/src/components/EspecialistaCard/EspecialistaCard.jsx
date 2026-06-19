import { useNavigate } from 'react-router-dom'
import { RiArrowRightLine } from 'react-icons/ri'
import PropTypes from 'prop-types'
import './EspecialistaCard.scss'

export default function EspecialistaCard({ especialista }) {
  const navigate = useNavigate()
  const { id, titulo, descripcionCorta, fotoUrl, usuario, servicios } = especialista

  const nombre = usuario
    ? `${usuario.priNombreUsuario ?? ''} ${usuario.priApellidoUsuario ?? ''}`.trim() || 'Especialista'
    : 'Especialista'
  const foto = fotoUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(nombre)}&background=6B8F71&color=fff&size=200`

  return (
    <div className="especialista-card">
      <div className="especialista-card__foto">
        <img src={foto} alt={nombre} />
      </div>
      <div className="especialista-card__body">
        <h3 className="especialista-card__nombre">{nombre}</h3>
        <p className="especialista-card__titulo">{titulo}</p>
        {descripcionCorta && (
          <p className="especialista-card__desc">{descripcionCorta}</p>
        )}
        {servicios && servicios.length > 0 && (
          <div className="especialista-card__chips">
            {servicios.slice(0, 3).map((es) => (
              <span key={es.id} className="chip">
                {es.servicio?.nombre || es.nombre}
              </span>
            ))}
            {servicios.length > 3 && (
              <span className="chip chip--more">+{servicios.length - 3}</span>
            )}
          </div>
        )}
        <button
          className="especialista-card__btn"
          onClick={() => navigate(`/equipo/${id}`)}
        >
          Ver perfil <RiArrowRightLine />
        </button>
      </div>
    </div>
  )
}

EspecialistaCard.propTypes = {
  especialista: PropTypes.shape({
    id: PropTypes.number.isRequired,
    titulo: PropTypes.string,
    descripcionCorta: PropTypes.string,
    fotoUrl: PropTypes.string,
    usuario: PropTypes.shape({
      priNombreUsuario: PropTypes.string,
      priApellidoUsuario: PropTypes.string
    }),
    servicios: PropTypes.array
  }).isRequired
}
