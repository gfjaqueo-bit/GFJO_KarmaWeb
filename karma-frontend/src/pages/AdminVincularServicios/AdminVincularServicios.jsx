import { useState, useEffect, useMemo } from 'react'
import { getAllAdmin as getAllEspecialistas } from '../../services/especialistaService'
import { setServiciosBulk } from '../../services/especialistaService'
import { getAllAdmin as getAllServicios } from '../../services/servicioService'
import Modal from '../../components/Modal/Modal'
import { toast } from 'react-toastify'
import '../../styles/admin-vincular-servicios.scss'

export default function AdminVincularServicios() {
  const [especialistas, setEspecialistas] = useState([])
  const [servicios, setServicios] = useState([])
  const [loading, setLoading] = useState(true)

  const [busqueda, setBusqueda] = useState('')
  const [seleccionado, setSeleccionado] = useState(null)
  const [checkeados, setCheckeados] = useState(new Set())

  const [guardando, setGuardando] = useState(false)
  const [modalConfirm, setModalConfirm] = useState(false)

  useEffect(() => {
    Promise.all([getAllEspecialistas(), getAllServicios()])
      .then(([espRes, srvRes]) => {
        setEspecialistas(espRes.data)
        setServicios(srvRes.data)
      })
      .catch(() => toast.error('Error al cargar datos'))
      .finally(() => setLoading(false))
  }, [])

  const especialistasFiltrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase()
    if (!q) return especialistas
    return especialistas.filter(e => {
      const u = e.usuario
      const nombre = `${u?.priNombreUsuario ?? ''} ${u?.segNombreUsuario ?? ''} ${u?.priApellidoUsuario ?? ''} ${u?.segApellidoUsuario ?? ''}`.toLowerCase()
      const rut = (u?.rut ?? '').toLowerCase()
      return nombre.includes(q) || rut.includes(q)
    })
  }, [especialistas, busqueda])

  const seleccionarEspecialista = (esp) => {
    setSeleccionado(esp)
    const ids = new Set((esp.servicios ?? []).map(es => es.servicio.id))
    setCheckeados(ids)
  }

  const toggleServicio = (id) => {
    setCheckeados(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const checkAll = () => setCheckeados(new Set(servicios.map(s => s.id)))
  const uncheckAll = () => setCheckeados(new Set())

  const hayCambios = () => {
    if (!seleccionado) return false
    const actuales = new Set((seleccionado.servicios ?? []).map(es => es.servicio.id))
    if (actuales.size !== checkeados.size) return true
    for (const id of checkeados) if (!actuales.has(id)) return true
    return false
  }

  const handleGuardar = async () => {
    if (!seleccionado) return
    setGuardando(true)
    setModalConfirm(false)
    try {
      const res = await setServiciosBulk(seleccionado.id, [...checkeados])
      // Actualizar el especialista en la lista local con los datos frescos
      setEspecialistas(prev => prev.map(e => e.id === res.data.id ? res.data : e))
      setSeleccionado(res.data)
      setCheckeados(new Set((res.data.servicios ?? []).map(es => es.servicio.id)))
      toast.success('Servicios actualizados correctamente')
    } catch {
      toast.error('Error al guardar los servicios')
    } finally {
      setGuardando(false)
    }
  }

  const nombreEsp = (e) => {
    const u = e.usuario
    return `${u?.priNombreUsuario ?? ''} ${u?.priApellidoUsuario ?? ''}`.trim()
  }

  if (loading) return (
    <main className="page-content">
      <div className="loading-container"><div className="spinner" /></div>
    </main>
  )

  return (
    <main className="page-content">
      <div className="vincular-srv section">
        <div className="container">
          <h1 className="section-title">Vincular <span>Servicios</span></h1>
          <p className="vincular-srv__intro">
            Selecciona un especialista para ver y editar los servicios habilitados en su perfil.
          </p>

          <div className="vincular-srv__layout">
            {/* ── Columna izquierda: lista de especialistas ── */}
            <div className="vincular-srv__col vincular-srv__col--izq">
              <div className="vincular-srv__col-header">
                <h3>Especialistas</h3>
                <input
                  type="text"
                  className="vincular-srv__busqueda"
                  placeholder="Buscar por nombre, apellido o RUT..."
                  value={busqueda}
                  onChange={e => setBusqueda(e.target.value)}
                />
              </div>

              <ul className="vincular-srv__lista">
                {especialistasFiltrados.length === 0 && (
                  <li className="vincular-srv__empty">Sin resultados</li>
                )}
                {especialistasFiltrados.map(esp => (
                  <li
                    key={esp.id}
                    className={`vincular-srv__item ${seleccionado?.id === esp.id ? 'vincular-srv__item--activo' : ''}`}
                    onClick={() => seleccionarEspecialista(esp)}
                  >
                    <div className="vincular-srv__item-nombre">{nombreEsp(esp)}</div>
                    <div className="vincular-srv__item-rut">{esp.usuario?.rut}</div>
                    <div className="vincular-srv__item-srvcount">
                      {(esp.servicios ?? []).length} servicio{(esp.servicios ?? []).length !== 1 ? 's' : ''}
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* ── Columna derecha: servicios con checkboxes ── */}
            <div className="vincular-srv__col vincular-srv__col--der">
              {!seleccionado ? (
                <div className="vincular-srv__placeholder">
                  <p>Selecciona un especialista para gestionar sus servicios</p>
                </div>
              ) : (
                <>
                  <div className="vincular-srv__col-header">
                    <h3>Servicios de {nombreEsp(seleccionado)}</h3>
                    <div className="vincular-srv__bulk-btns">
                      <button className="btn-secondary btn--sm" onClick={checkAll}>
                        Marcar todos
                      </button>
                      <button className="btn-secondary btn--sm" onClick={uncheckAll}>
                        Desmarcar todos
                      </button>
                    </div>
                  </div>

                  <ul className="vincular-srv__servicios">
                    {servicios.map(srv => (
                      <li
                        key={srv.id}
                        className={`vincular-srv__srv-item ${checkeados.has(srv.id) ? 'vincular-srv__srv-item--activo' : ''}`}
                        onClick={() => toggleServicio(srv.id)}
                      >
                        <input
                          type="checkbox"
                          checked={checkeados.has(srv.id)}
                          onChange={() => toggleServicio(srv.id)}
                          onClick={e => e.stopPropagation()}
                          className="vincular-srv__checkbox"
                        />
                        <div className="vincular-srv__srv-info">
                          <span className="vincular-srv__srv-nombre">{srv.nombre}</span>
                          <span className="vincular-srv__srv-desc">{srv.descripcion}</span>
                        </div>
                      </li>
                    ))}
                  </ul>

                  <div className="vincular-srv__footer">
                    <span className="vincular-srv__count">
                      {checkeados.size} de {servicios.length} servicios seleccionados
                    </span>
                    <button
                      className="btn-primary"
                      onClick={() => setModalConfirm(true)}
                      disabled={guardando || !hayCambios()}
                    >
                      {guardando ? 'Guardando...' : 'Guardar cambios'}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modal de confirmación */}
      <Modal
        isOpen={modalConfirm}
        onClose={() => setModalConfirm(false)}
        title="Confirmar cambios"
        size="sm"
      >
        <div style={{ padding: '8px 0' }}>
          <p style={{ marginBottom: 16 }}>
            ¿Estás seguro de que deseas actualizar los servicios de{' '}
            <strong>{seleccionado ? nombreEsp(seleccionado) : ''}</strong>?
          </p>
          <div className="vincular-srv__confirm-detalle">
            <p><strong>{checkeados.size}</strong> servicio{checkeados.size !== 1 ? 's' : ''} quedarán habilitados:</p>
            <ul>
              {servicios.filter(s => checkeados.has(s.id)).map(s => (
                <li key={s.id}>{s.nombre}</li>
              ))}
              {checkeados.size === 0 && <li style={{ color: '#C0392B' }}>Ninguno (se eliminarán todos)</li>}
            </ul>
          </div>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 16 }}>
            <button className="btn-secondary" onClick={() => setModalConfirm(false)}>
              Cancelar
            </button>
            <button className="btn-primary" onClick={handleGuardar} disabled={guardando}>
              {guardando ? 'Guardando...' : 'Confirmar'}
            </button>
          </div>
        </div>
      </Modal>
    </main>
  )
}
