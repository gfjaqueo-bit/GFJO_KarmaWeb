import { useState, useMemo, useEffect } from 'react'
import dayjs from 'dayjs'
import Modal from '../../components/Modal/Modal'
import {
  getHorarioCentro,
  generarHorasDisponibles,
  generarHorasHasta,
  generarSlots,
  validarRangoLote,
  esDiaNoLaboral,
  horaAMinutos,
} from '../../validators/horarioValidators'

// ── Constantes ────────────────────────────────────────────────────────────────

const DURACIONES      = [30, 45, 60]
const MODALIDADES     = ['PRESENCIAL', 'ONLINE', 'AMBAS']
const MODALIDAD_LABEL = { PRESENCIAL: 'Presencial', ONLINE: 'Online', AMBAS: 'Ambas' }
const TIPOS_ATENCION  = ['INDIVIDUAL', 'FAMILIAR']
const TIPO_LABEL      = { INDIVIDUAL: 'Individual', FAMILIAR: 'Familiar' }
const PASO_LABELS     = ['Fecha', 'Horario', 'Configuración', 'Confirmar']
const MIN_ALMUERZO    = 300 // 5 horas en minutos

const INIT = {
  fecha:              '',
  duracion:           60,
  usarCustom:         false,
  duracionCustom:     '',
  horaDesde:          '',
  horaHasta:          '',
  estado:             'LIBRE',
  modalidad:          'PRESENCIAL',
  tipoAtencion:       'INDIVIDUAL',
  aceptaFonasa:       false,
  precioFonasa:       '',
  aceptaIsapre:       false,
  precioIsapre:       '',
  aceptaParticular:   true,
  precioParticular:   '',
  incluirAlmuerzo:    true,
  almuerzoSlotIndex:  null,
  almuerzoConfirmado: false,
}

// ── Paso 1: Fecha ─────────────────────────────────────────────────────────────

function PasoFecha({ data, setData }) {
  return (
    <div className="wizard-paso">
      <div className="form-group">
        <label>Fecha del día</label>
        <input
          type="date"
          min={dayjs().format('YYYY-MM-DD')}
          value={data.fecha}
          onChange={(e) =>
            setData((p) => ({
              ...p,
              fecha:              e.target.value,
              horaDesde:          '',
              horaHasta:          '',
              almuerzoSlotIndex:  null,
              incluirAlmuerzo:    true,
              almuerzoConfirmado: false,
            }))
          }
        />
        {data.fecha && (
          <span className="horario-hint">
            Horario hábil:{' '}
            {(() => {
              const h = getHorarioCentro(data.fecha)
              return `${h.inicio} – ${h.fin}`
            })()}
            {esDiaNoLaboral(data.fecha) ? ' (fin de semana / festivo)' : ''}
          </span>
        )}
      </div>
    </div>
  )
}

// ── Paso 2: Horario ────────────────────────────────────────────────────────────

function PasoHorario({ data, setData, errHorario, onConfirmSobre90, esperandoConfirm }) {
  const [confirmSinAlmuerzo, setConfirmSinAlmuerzo] = useState(false)

  const durActual = data.usarCustom ? Number(data.duracionCustom) : data.duracion

  const horasDesde = useMemo(
    () => generarHorasDisponibles(data.fecha, durActual || 15),
    [data.fecha, durActual],
  )

  const horasHasta = useMemo(
    () =>
      data.horaDesde
        ? generarHorasHasta(data.fecha, data.horaDesde, durActual || 15)
        : [],
    [data.fecha, data.horaDesde, durActual],
  )

  const slots = useMemo(
    () => generarSlots(data.horaDesde, data.horaHasta, durActual),
    [data.horaDesde, data.horaHasta, durActual],
  )

  const totalRangeMin = useMemo(() => {
    if (!data.horaDesde || !data.horaHasta) return 0
    return horaAMinutos(data.horaHasta) - horaAMinutos(data.horaDesde)
  }, [data.horaDesde, data.horaHasta])

  const necesitaAlmuerzo = totalRangeMin >= MIN_ALMUERZO

  // ── Handlers que resetean campos dependientes ──────────────────────────────

  const handleDuracionPill = (d) => {
    setData((p) => ({
      ...p,
      duracion:           d,
      usarCustom:         false,
      duracionCustom:     '',
      horaHasta:          '',
      almuerzoSlotIndex:  null,
      incluirAlmuerzo:    true,
      almuerzoConfirmado: false,
    }))
  }

  const handleDuracionCustom = (v) => {
    setData((p) => ({
      ...p,
      duracionCustom:     v,
      horaHasta:          '',
      almuerzoSlotIndex:  null,
      incluirAlmuerzo:    true,
      almuerzoConfirmado: false,
    }))
  }

  const handleDesdeChange = (val) => {
    setData((p) => ({
      ...p,
      horaDesde:          val,
      horaHasta:          '',
      almuerzoSlotIndex:  null,
      incluirAlmuerzo:    true,
      almuerzoConfirmado: false,
    }))
    setConfirmSinAlmuerzo(false)
  }

  const handleHastaChange = (val) => {
    setData((p) => ({
      ...p,
      horaHasta:          val,
      almuerzoSlotIndex:  null,
      incluirAlmuerzo:    true,
      almuerzoConfirmado: false,
    }))
    setConfirmSinAlmuerzo(false)
  }

  const handleToggleAlmuerzo = (checked) => {
    if (!checked) {
      setConfirmSinAlmuerzo(true)
    } else {
      setData((p) => ({ ...p, incluirAlmuerzo: true, almuerzoConfirmado: false }))
    }
  }

  const confirmarSinAlmuerzo = () => {
    setData((p) => ({
      ...p,
      incluirAlmuerzo:    false,
      almuerzoSlotIndex:  null,
      almuerzoConfirmado: true,
    }))
    setConfirmSinAlmuerzo(false)
  }

  const cancelarSinAlmuerzo = () => {
    setData((p) => ({ ...p, incluirAlmuerzo: true }))
    setConfirmSinAlmuerzo(false)
  }

  return (
    <div className="wizard-paso">

      {/* ── Duración ── */}
      <div className="form-group">
        <label>Duración de la sesión</label>
        <div className="duracion-pills">
          {DURACIONES.map((d) => (
            <button
              key={d}
              type="button"
              className={`duracion-pill ${!data.usarCustom && data.duracion === d ? 'duracion-pill--activo' : ''}`}
              onClick={() => handleDuracionPill(d)}
            >
              {d} min
            </button>
          ))}
          <button
            type="button"
            className={`duracion-pill ${data.usarCustom ? 'duracion-pill--activo' : ''}`}
            onClick={() =>
              setData((p) => ({
                ...p,
                usarCustom:         true,
                horaHasta:          '',
                almuerzoSlotIndex:  null,
                incluirAlmuerzo:    true,
                almuerzoConfirmado: false,
              }))
            }
          >
            Otro
          </button>
        </div>
        {data.usarCustom && (
          <div style={{ marginTop: '0.5rem' }}>
            <input
              type="number"
              min={1}
              max={999}
              placeholder="Minutos (ej: 90)"
              value={data.duracionCustom}
              onChange={(e) => {
                const v = e.target.value.replace(/\D/g, '').slice(0, 3)
                handleDuracionCustom(v)
              }}
              style={{ width: '140px' }}
            />
            {data.usarCustom && !data.duracionCustom && (
              <span className="error-msg">Ingresa los minutos</span>
            )}
          </div>
        )}
      </div>

      {/* ── Desde / Hasta ── */}
      <div className="form-row">
        <div className="form-group">
          <label>Desde</label>
          <select
            value={data.horaDesde}
            onChange={(e) => handleDesdeChange(e.target.value)}
          >
            <option value="">Selecciona...</option>
            {horasDesde.map((h) => (
              <option key={h} value={h}>{h}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>Hasta</label>
          <select
            value={data.horaHasta}
            onChange={(e) => handleHastaChange(e.target.value)}
            disabled={!data.horaDesde || horasHasta.length === 0}
          >
            <option value="">Selecciona...</option>
            {horasHasta.map((h) => (
              <option key={h} value={h}>{h}</option>
            ))}
          </select>
        </div>
      </div>

      {/* ── Conteo + vista previa de bloques ── */}
      {slots.length > 0 && (
        <>
          <div className="slots-preview">
            Se crearán{' '}
            <strong>{slots.length}</strong> bloque{slots.length !== 1 ? 's' : ''}{' '}
            de <strong>{durActual} min</strong>
            {necesitaAlmuerzo && data.incluirAlmuerzo && data.almuerzoSlotIndex !== null && (
              <> (incluye 1 bloque de almuerzo bloqueado)</>
            )}
          </div>
          <div className="bloques-strip">
            <div className="bloques-strip__label">Vista previa</div>
            <div className="bloques-strip__items">
              {slots.map((slot, i) => {
                const esAlmuerzo =
                  necesitaAlmuerzo &&
                  data.incluirAlmuerzo &&
                  data.almuerzoSlotIndex === i
                const mod = esAlmuerzo
                  ? 'almuerzo'
                  : data.estado === 'BLOQUEADO'
                  ? 'bloqueado'
                  : 'libre'
                return (
                  <span
                    key={i}
                    className={`bloques-strip__item bloques-strip__item--${mod}`}
                    title={`${slot.inicio} – ${slot.fin}${esAlmuerzo ? ' · Almuerzo' : ''}`}
                  >
                    {esAlmuerzo ? `🍽 ${slot.inicio}` : slot.inicio}
                  </span>
                )
              })}
            </div>
          </div>
        </>
      )}

      {/* ── Sección almuerzo (solo si rango >= 5 h) ── */}
      {necesitaAlmuerzo && (
        <div className="almuerzo-section">
          <div className="form-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={data.incluirAlmuerzo}
                onChange={(e) => handleToggleAlmuerzo(e.target.checked)}
              />
              Incluir hora de almuerzo (bloqueada)
            </label>
          </div>

          {data.incluirAlmuerzo && slots.length > 0 && (
            <div className="form-group">
              <label>Bloque de almuerzo</label>
              <select
                value={data.almuerzoSlotIndex ?? ''}
                onChange={(e) =>
                  setData((p) => ({
                    ...p,
                    almuerzoSlotIndex: e.target.value === '' ? null : Number(e.target.value),
                  }))
                }
              >
                <option value="">Selecciona el bloque...</option>
                {slots.map((slot, i) => (
                  <option key={i} value={i}>
                    Bloque {i + 1}: {slot.inicio} – {slot.fin}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Confirmación: sin almuerzo */}
          {confirmSinAlmuerzo && (
            <div className="confirm-overlay">
              <p>
                Al trabajar 5 o más horas seguidas, se recomienda reservar un bloque para
                almuerzo. ¿Desea continuar sin hora de almuerzo?
              </p>
              <div className="confirm-overlay__btns">
                <button type="button" className="btn-secondary" onClick={cancelarSinAlmuerzo}>
                  No, agregar almuerzo
                </button>
                <button type="button" className="btn-primary" onClick={confirmarSinAlmuerzo}>
                  Sí, continuar sin almuerzo
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {errHorario && <span className="error-msg">{errHorario}</span>}

      {/* Confirmación: duración > 90 min */}
      {esperandoConfirm && (
        <div className="confirm-overlay">
          <p>
            ⚠️ La duración supera los 90 minutos. ¿Está seguro de que desea ingresar un
            servicio con un tiempo sobre 90 minutos?
          </p>
          <div className="confirm-overlay__btns">
            <button type="button" className="btn-secondary" onClick={() => onConfirmSobre90(false)}>
              No, volver
            </button>
            <button type="button" className="btn-primary" onClick={() => onConfirmSobre90(true)}>
              Sí, ingresar
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

// ── Paso 3: Configuración ──────────────────────────────────────────────────────

function PasoConfig({ data, setData, especialistaTarifa }) {
  const bloqueado = data.estado === 'BLOQUEADO'
  const esInd     = data.tipoAtencion === 'INDIVIDUAL'

  const defaultFonasa = esInd
    ? (especialistaTarifa?.valorTerapiaIndividualFonasa ?? '')
    : (especialistaTarifa?.valorTerapiaFamiliarFonasa   ?? '')

  const defaultIsapre = esInd
    ? (especialistaTarifa?.valorTerapiaIndividualIsapre ?? '')
    : (especialistaTarifa?.valorTerapiaFamiliarIsapre   ?? '')

  const defaultParticular = esInd
    ? (especialistaTarifa?.valorTerapiaIndividualParticular ?? '')
    : (especialistaTarifa?.valorTerapiaFamiliarParticular   ?? '')

  const tieneFonasa = !!defaultFonasa
  const tieneIsapre = !!defaultIsapre

  const ningunoActivo = !data.aceptaFonasa && !data.aceptaIsapre && !data.aceptaParticular

  const cambiarTipo = (tipo) => {
    const newFonasa = tipo === 'INDIVIDUAL'
      ? (especialistaTarifa?.valorTerapiaIndividualFonasa ?? '')
      : (especialistaTarifa?.valorTerapiaFamiliarFonasa   ?? '')
    const newIsapre = tipo === 'INDIVIDUAL'
      ? (especialistaTarifa?.valorTerapiaIndividualIsapre ?? '')
      : (especialistaTarifa?.valorTerapiaFamiliarIsapre   ?? '')
    const newParticular = tipo === 'INDIVIDUAL'
      ? (especialistaTarifa?.valorTerapiaIndividualParticular ?? '')
      : (especialistaTarifa?.valorTerapiaFamiliarParticular   ?? '')

    setData((p) => ({
      ...p,
      tipoAtencion:    tipo,
      precioFonasa:    p.aceptaFonasa    ? String(newFonasa    || '') : '',
      precioIsapre:    p.aceptaIsapre    ? String(newIsapre    || '') : '',
      precioParticular: p.aceptaParticular ? String(newParticular || '') : '',
    }))
  }

  return (
    <div className="wizard-paso">
      <div className="form-group">
        <label>Tipo de bloque</label>
        <div className="duracion-pills">
          <button
            type="button"
            className={`duracion-pill ${!bloqueado ? 'duracion-pill--activo' : ''}`}
            onClick={() =>
              setData((p) => ({
                ...p,
                estado:           'LIBRE',
                aceptaFonasa:     tieneFonasa,
                precioFonasa:     tieneFonasa    ? String(defaultFonasa)     : '',
                aceptaIsapre:     tieneIsapre,
                precioIsapre:     tieneIsapre    ? String(defaultIsapre)     : '',
                aceptaParticular: true,
                precioParticular: String(defaultParticular),
              }))
            }
          >
            ✓ Disponible
          </button>
          <button
            type="button"
            className={`duracion-pill ${bloqueado ? 'duracion-pill--bloq' : ''}`}
            onClick={() =>
              setData((p) => ({
                ...p,
                estado:           'BLOQUEADO',
                aceptaFonasa:     false,
                precioFonasa:     '',
                aceptaIsapre:     false,
                precioIsapre:     '',
                aceptaParticular: false,
                precioParticular: '',
              }))
            }
          >
            🔒 Bloqueado
          </button>
        </div>
        {bloqueado && (
          <p className="bloque-bloq-hint">
            Este horario quedará bloqueado y no podrá ser reservado por pacientes.
          </p>
        )}
      </div>

      {!bloqueado && (
        <>
          <div className="form-group">
            <label>Tipo de atención</label>
            <div className="duracion-pills">
              {TIPOS_ATENCION.map((t) => (
                <button
                  key={t}
                  type="button"
                  className={`duracion-pill ${data.tipoAtencion === t ? 'duracion-pill--activo' : ''}`}
                  onClick={() => cambiarTipo(t)}
                >
                  {TIPO_LABEL[t]}
                </button>
              ))}
            </div>
            <p className="wizard-hint" style={{ marginTop: '0.4rem' }}>
              {esInd
                ? 'Sesión con un solo paciente.'
                : 'Sesión con grupo familiar o pareja.'}
            </p>
          </div>

          <div className="form-group">
            <label>Modalidad de atención</label>
            <div className="duracion-pills">
              {MODALIDADES.map((m) => (
                <button
                  key={m}
                  type="button"
                  className={`duracion-pill ${data.modalidad === m ? 'duracion-pill--activo' : ''}`}
                  onClick={() => setData((p) => ({ ...p, modalidad: m }))}
                >
                  {MODALIDAD_LABEL[m]}
                </button>
              ))}
            </div>
          </div>

          {tieneFonasa ? (
            <div className="form-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={data.aceptaFonasa}
                  onChange={(e) => {
                    const checked = e.target.checked
                    if (!checked && !data.aceptaIsapre && !data.aceptaParticular) return
                    setData((p) => ({
                      ...p,
                      aceptaFonasa: checked,
                      precioFonasa: checked ? (p.precioFonasa || String(defaultFonasa)) : '',
                    }))
                  }}
                />
                Acepta FONASA
              </label>
              {data.aceptaFonasa && (
                <div style={{ marginTop: '0.5rem' }}>
                  <label style={{ fontSize: '0.82rem', color: '#7A6E68' }}>Precio FONASA (CLP)</label>
                  <input
                    type="number"
                    min={0}
                    placeholder="Ej: 15000"
                    value={data.precioFonasa}
                    onChange={(e) => setData((p) => ({ ...p, precioFonasa: e.target.value }))}
                    style={{ marginTop: '4px' }}
                  />
                </div>
              )}
            </div>
          ) : (
            <p className="wizard-hint" style={{ color: '#B57A4C' }}>
              FONASA no habilitado para tu cuenta. Contacta al administrador para configurarlo.
            </p>
          )}

          {tieneIsapre ? (
            <div className="form-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={data.aceptaIsapre}
                  onChange={(e) => {
                    const checked = e.target.checked
                    if (!checked && !data.aceptaFonasa && !data.aceptaParticular) return
                    setData((p) => ({
                      ...p,
                      aceptaIsapre: checked,
                      precioIsapre: checked ? (p.precioIsapre || String(defaultIsapre)) : '',
                    }))
                  }}
                />
                Acepta ISAPRE
              </label>
              {data.aceptaIsapre && (
                <div style={{ marginTop: '0.5rem' }}>
                  <label style={{ fontSize: '0.82rem', color: '#7A6E68' }}>Precio ISAPRE (CLP)</label>
                  <input
                    type="number"
                    min={0}
                    placeholder="Ej: 25000"
                    value={data.precioIsapre}
                    onChange={(e) => setData((p) => ({ ...p, precioIsapre: e.target.value }))}
                    style={{ marginTop: '4px' }}
                  />
                </div>
              )}
            </div>
          ) : (
            <p className="wizard-hint" style={{ color: '#B57A4C' }}>
              ISAPRE no habilitado para tu cuenta. Contacta al administrador para configurarlo.
            </p>
          )}

          <div className="form-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={data.aceptaParticular}
                onChange={(e) => {
                  const checked = e.target.checked
                  if (!checked && !data.aceptaFonasa && !data.aceptaIsapre) return
                  setData((p) => ({
                    ...p,
                    aceptaParticular: checked,
                    precioParticular: checked ? (p.precioParticular || String(defaultParticular)) : '',
                  }))
                }}
              />
              Acepta Particular
            </label>
            {data.aceptaParticular && (
              <div style={{ marginTop: '0.5rem' }}>
                <label style={{ fontSize: '0.82rem', color: '#7A6E68' }}>Precio Particular (CLP)</label>
                <input
                  type="number"
                  min={0}
                  placeholder="Ej: 65000"
                  value={data.precioParticular}
                  onChange={(e) => setData((p) => ({ ...p, precioParticular: e.target.value }))}
                  style={{ marginTop: '4px' }}
                />
              </div>
            )}
          </div>

          {ningunoActivo && (
            <p className="wizard-hint" style={{ color: '#C0392B' }}>
              Debes marcar al menos un tipo de atención (FONASA, ISAPRE o Particular).
            </p>
          )}
        </>
      )}
    </div>
  )
}

// ── Paso 4: Resumen ────────────────────────────────────────────────────────────

function PasoResumen({ data }) {
  const durActual     = data.usarCustom ? Number(data.duracionCustom) : data.duracion
  const slots         = generarSlots(data.horaDesde, data.horaHasta, durActual)
  const totalRangeMin = data.horaDesde && data.horaHasta
    ? horaAMinutos(data.horaHasta) - horaAMinutos(data.horaDesde)
    : 0
  const tieneAlmuerzo  = totalRangeMin >= MIN_ALMUERZO && data.incluirAlmuerzo
  const slotAlmuerzo   = tieneAlmuerzo && data.almuerzoSlotIndex !== null
    ? slots[data.almuerzoSlotIndex]
    : null
  const bloqDisponibles = tieneAlmuerzo ? slots.length - 1 : slots.length

  return (
    <div className="wizard-paso">
      <div className="resumen-bloque">
        <div className="resumen-fila">
          <span>📅 Fecha</span>
          <span>{dayjs(data.fecha).format('dddd D [de] MMMM YYYY')}</span>
        </div>
        <div className="resumen-fila">
          <span>⏰ Rango</span>
          <span>{data.horaDesde} – {data.horaHasta}</span>
        </div>
        <div className="resumen-fila">
          <span>⏱ Duración</span>
          <span>{durActual} min por sesión</span>
        </div>
        <div className="resumen-fila">
          <span>📦 Total bloques</span>
          <span>
            {slots.length} bloque{slots.length !== 1 ? 's' : ''}
            {tieneAlmuerzo
              ? ` (${bloqDisponibles} disponible${bloqDisponibles !== 1 ? 's' : ''} + 1 almuerzo)`
              : ''}
          </span>
        </div>
        {tieneAlmuerzo && slotAlmuerzo && (
          <div className="resumen-fila">
            <span>🍽 Almuerzo</span>
            <span style={{ color: '#888' }}>
              🔒 {slotAlmuerzo.inicio} – {slotAlmuerzo.fin} (Bloqueado)
            </span>
          </div>
        )}
        <div className="resumen-fila">
          <span>🔖 Estado</span>
          <span style={{ fontWeight: 700, color: data.estado === 'BLOQUEADO' ? '#888' : '#6B8F71' }}>
            {data.estado === 'BLOQUEADO' ? '🔒 Bloqueado' : '✓ Disponible'}
          </span>
        </div>
        {data.estado !== 'BLOQUEADO' && (
          <>
            <div className="resumen-fila">
              <span>🩺 Tipo de atención</span>
              <span>{TIPO_LABEL[data.tipoAtencion] ?? data.tipoAtencion}</span>
            </div>
            <div className="resumen-fila">
              <span>🏠 Modalidad</span>
              <span>{MODALIDAD_LABEL[data.modalidad]}</span>
            </div>
            {data.aceptaFonasa && (
              <div className="resumen-fila">
                <span>💊 FONASA</span>
                <span>
                  {data.precioFonasa
                    ? `$${Number(data.precioFonasa).toLocaleString('es-CL')}`
                    : 'Sí (sin precio)'}
                </span>
              </div>
            )}
            {data.aceptaIsapre && (
              <div className="resumen-fila">
                <span>🏥 ISAPRE</span>
                <span>
                  {data.precioIsapre
                    ? `$${Number(data.precioIsapre).toLocaleString('es-CL')}`
                    : 'Sí (sin precio)'}
                </span>
              </div>
            )}
            {data.aceptaParticular && (
              <div className="resumen-fila">
                <span>💰 Particular</span>
                <span>
                  {data.precioParticular
                    ? `$${Number(data.precioParticular).toLocaleString('es-CL')}`
                    : 'Sí (sin precio)'}
                </span>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

// ── Wizard principal ───────────────────────────────────────────────────────────

export default function NuevoBloqueWizard({ isOpen, onClose, onCrear, guardando, fechaInicial = '', especialistaTarifa = null }) {
  const [paso, setPaso]                  = useState(1)
  const [data, setData]                  = useState(INIT)
  const [errHorario, setErrHorario]      = useState('')
  const [esperandoConfirm, setEsperando] = useState(false)

  useEffect(() => {
    if (isOpen) {
      const defaultParticular = especialistaTarifa?.valorTerapiaIndividualParticular ?? ''
      const base = {
        ...INIT,
        precioParticular: String(defaultParticular),
        ...(fechaInicial ? { fecha: fechaInicial } : {}),
      }
      setData(base)
      setPaso(1)
      setErrHorario('')
      setEsperando(false)
    }
  }, [isOpen, fechaInicial, especialistaTarifa])

  const durActual = data.usarCustom ? Number(data.duracionCustom) : data.duracion

  const totalRangeMin = useMemo(() => {
    if (!data.horaDesde || !data.horaHasta) return 0
    return horaAMinutos(data.horaHasta) - horaAMinutos(data.horaDesde)
  }, [data.horaDesde, data.horaHasta])

  const necesitaAlmuerzo = totalRangeMin >= MIN_ALMUERZO

  // ── Validaciones por paso ──────────────────────────────────────────────────

  const validarPaso1 = () => !!data.fecha

  const validarPaso2 = () => {
    if (data.usarCustom && (!data.duracionCustom || Number(data.duracionCustom) <= 0)) return false
    if (!data.horaDesde || !data.horaHasta) return false

    const res = validarRangoLote(data.fecha, data.horaDesde, data.horaHasta, durActual)
    if (!res.valido) { setErrHorario(res.mensaje); return false }

    if (necesitaAlmuerzo && data.incluirAlmuerzo && data.almuerzoSlotIndex === null) {
      setErrHorario('Debes seleccionar el bloque de almuerzo')
      return false
    }
    setErrHorario('')
    return true
  }

  const avanzar = () => {
    if (paso === 1 && !validarPaso1()) return
    if (paso === 2) {
      if (!validarPaso2()) return
      if (durActual > 90 && !esperandoConfirm) {
        setEsperando(true)
        return
      }
    }
    setEsperando(false)
    setPaso((p) => p + 1)
  }

  const handleConfirmSobre90 = (confirmar) => {
    setEsperando(false)
    if (confirmar) setPaso((p) => p + 1)
  }

  const handleCrear = () => {
    const slots = generarSlots(data.horaDesde, data.horaHasta, durActual)
    const tieneAlmuerzo = necesitaAlmuerzo && data.incluirAlmuerzo

    const bloques = slots.map((slot, i) => {
      const esAlmuerzo  = tieneAlmuerzo && i === data.almuerzoSlotIndex
      const estadoSlot  = esAlmuerzo ? 'BLOQUEADO' : data.estado
      const esLibre     = estadoSlot === 'LIBRE'
      return {
        fecha:            data.fecha,
        horaInicio:       slot.inicio,
        horaFin:          slot.fin,
        estado:           estadoSlot,
        modalidad:        esLibre ? data.modalidad : null,
        tipoAtencion:     esLibre ? data.tipoAtencion : null,
        aceptaFonasa:     esLibre ? data.aceptaFonasa : false,
        precioFonasa:     esLibre && data.aceptaFonasa && data.precioFonasa
          ? Number(data.precioFonasa)
          : null,
        aceptaIsapre:     esLibre ? data.aceptaIsapre : false,
        precioIsapre:     esLibre && data.aceptaIsapre && data.precioIsapre
          ? Number(data.precioIsapre)
          : null,
        aceptaParticular: esLibre ? data.aceptaParticular : false,
        precioParticular: esLibre && data.aceptaParticular && data.precioParticular
          ? Number(data.precioParticular)
          : null,
      }
    })
    onCrear(bloques)
  }

  const canAvanzar = (() => {
    if (paso === 1) return validarPaso1()
    if (paso === 2) {
      if (data.usarCustom && !data.duracionCustom) return false
      if (!data.horaDesde || !data.horaHasta) return false
      if (necesitaAlmuerzo && data.incluirAlmuerzo && data.almuerzoSlotIndex === null) return false
      return true
    }
    return true
  })()

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Nuevo bloque (día)" size="lg">
      {/* Indicador de pasos */}
      <div className="wizard-steps">
        {PASO_LABELS.map((label, i) => (
          <div
            key={label}
            className={[
              'wizard-step',
              paso === i + 1 ? 'wizard-step--activo' : '',
              paso > i + 1  ? 'wizard-step--listo'  : '',
            ].join(' ')}
          >
            <div className="wizard-step__num">{paso > i + 1 ? '✓' : i + 1}</div>
            <span>{label}</span>
          </div>
        ))}
      </div>

      <div className="modal-form" style={{ marginTop: '1.5rem' }}>
        {paso === 1 && <PasoFecha data={data} setData={setData} />}
        {paso === 2 && (
          <PasoHorario
            data={data}
            setData={setData}
            errHorario={errHorario}
            onConfirmSobre90={handleConfirmSobre90}
            esperandoConfirm={esperandoConfirm}
          />
        )}
        {paso === 3 && <PasoConfig data={data} setData={setData} especialistaTarifa={especialistaTarifa} />}
        {paso === 4 && <PasoResumen data={data} />}

        <div className="modal-actions">
          {paso > 1 && !esperandoConfirm && (
            <button type="button" className="btn-secondary" onClick={() => setPaso((p) => p - 1)}>
              ← Atrás
            </button>
          )}
          <button type="button" className="btn-secondary" onClick={onClose}>
            Cancelar
          </button>
          {paso < 4 ? (
            <button
              type="button"
              className="btn-primary"
              onClick={avanzar}
              disabled={!canAvanzar || esperandoConfirm}
            >
              Siguiente →
            </button>
          ) : (
            <button
              type="button"
              className="btn-primary"
              onClick={handleCrear}
              disabled={guardando}
            >
              {guardando ? 'Creando...' : 'Crear bloques'}
            </button>
          )}
        </div>
      </div>
    </Modal>
  )
}
