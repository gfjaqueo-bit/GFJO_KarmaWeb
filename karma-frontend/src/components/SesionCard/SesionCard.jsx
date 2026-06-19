import { useState } from 'react'
import dayjs from 'dayjs'
import 'dayjs/locale/es'
import { RiCalendarLine, RiTimeLine, RiUserLine, RiMoneyDollarCircleLine } from 'react-icons/ri'
import { cancelarSesion } from '../../services/sesionService'
import Modal from '../Modal/Modal'
import { toast } from 'react-toastify'
import PropTypes from 'prop-types'
import './SesionCard.scss'

dayjs.locale('es')

const ESTADO_LABELS = {
  PENDIENTE:  { label: 'Pendiente',  cls: 'pendiente' },
  CONFIRMADA: { label: 'Confirmada', cls: 'confirmada' },
  COMPLETADA: { label: 'Completada', cls: 'completada' },
  CANCELADA:  { label: 'Cancelada',  cls: 'cancelada' },
  CADUCADA:   { label: 'Caducada',   cls: 'caducada'  }
}

export default function SesionCard({ sesion, rol = 'PACIENTE', onCancelada }) {
  const { id, bloqueHorario, especialistaServicio, estado, precioFinal, paciente, especialista } = sesion
  const [confirmando, setConfirmando] = useState(false)

  const fecha = bloqueHorario?.fecha ? dayjs(bloqueHorario.fecha).format('dddd D [de] MMMM YYYY') : '—'
  const hora  = bloqueHorario ? `${bloqueHorario.horaInicio} — ${bloqueHorario.horaFin}` : '—'
  const servicio = especialistaServicio?.servicio?.nombre || '—'
  const persona  = rol === 'PACIENTE'
    ? `${especialista?.usuario?.priNombreUsuario || ''} ${especialista?.usuario?.priApellidoUsuario || ''}`.trim()
    : `${paciente?.priNombreUsuario || ''} ${paciente?.priApellidoUsuario || ''}`.trim()
  const estadoInfo = ESTADO_LABELS[estado] || { label: estado, cls: 'pendiente' }

  const handleCancelar = async () => {
    try {
      await cancelarSesion(id)
      toast.success('Sesión cancelada correctamente')
      onCancelada?.(id)
    } catch {
      toast.error('No se pudo cancelar la sesión')
    } finally {
      setConfirmando(false)
    }
  }

  return (
    <>
      <div className={`sesion-card sesion-card--${estadoInfo.cls}`}>
        <div className="sesion-card__header">
          <span className={`badge badge--${estadoInfo.cls}`}>{estadoInfo.label}</span>
          <span className="sesion-card__servicio">{servicio}</span>
        </div>

        <div className="sesion-card__info">
          <div className="sesion-card__row">
            <RiUserLine />
            <span>{persona}</span>
          </div>
          <div className="sesion-card__row">
            <RiCalendarLine />
            <span style={{ textTransform: 'capitalize' }}>{fecha}</span>
          </div>
          <div className="sesion-card__row">
            <RiTimeLine />
            <span>{hora}</span>
          </div>
          <div className="sesion-card__row">
            <RiMoneyDollarCircleLine />
            <span>${Number(precioFinal).toLocaleString('es-CL')} CLP</span>
          </div>
        </div>

        {estado === 'PENDIENTE' && (
          <div className="sesion-card__actions">
            <button className="btn-danger" onClick={() => setConfirmando(true)}>
              Cancelar sesión
            </button>
          </div>
        )}
      </div>

      <Modal
        isOpen={confirmando}
        onClose={() => setConfirmando(false)}
        title="Cancelar sesión"
        size="sm"
      >
        <div style={{ padding: '4px 0' }}>
          <p style={{ marginBottom: 20 }}>
            ¿Estás seguro de que deseas cancelar la sesión de <strong>{servicio}</strong>
            {' '}el <strong style={{ textTransform: 'capitalize' }}>{fecha}</strong>?
            Esta acción no se puede deshacer.
          </p>
          <div className="modal-actions">
            <button className="btn-secondary" onClick={() => setConfirmando(false)}>No, volver</button>
            <button className="btn-danger" onClick={handleCancelar}>Sí, cancelar sesión</button>
          </div>
        </div>
      </Modal>
    </>
  )
}

SesionCard.propTypes = {
  sesion: PropTypes.object.isRequired,
  rol: PropTypes.string,
  onCancelada: PropTypes.func
}
