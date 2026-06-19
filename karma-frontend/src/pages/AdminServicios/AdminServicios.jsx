import { useState, useEffect, useMemo } from 'react'
import { getAllAdmin, createServicio, updateServicio, deleteServicio, activarServicio } from '../../services/servicioService'
import Modal from '../../components/Modal/Modal'
import PageHeader from '../../components/UI/PageHeader'
import TableFilters from '../../components/UI/TableFilters'
import TableActionButtons from '../../components/UI/TableActionButtons'
import { toast } from 'react-toastify'
import '../../styles/admin.scss'

const MAX_NOMBRE = 50
const EMPTY_FORM = { nombre: '', descripcion: '' }

export default function AdminServicios() {
  const [servicios, setServicios]       = useState([])
  const [loading, setLoading]           = useState(true)
  const [modal, setModal]               = useState(false)
  const [editando, setEditando]         = useState(null)
  const [form, setForm]                 = useState(EMPTY_FORM)
  const [guardando, setGuardando]       = useState(false)
  const [busqueda, setBusqueda]         = useState('')
  const [filtroEstado, setFiltroEstado] = useState('todos')
  const [confirmar, setConfirmar]       = useState(null) // { tipo: 'activar'|'desactivar', servicio }

  const cargar = () => {
    setLoading(true)
    getAllAdmin()
      .then((r) => setServicios(r.data))
      .catch(() => toast.error('Error al cargar servicios'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { cargar() }, [])

  const abrirCrear = () => {
    setEditando(null)
    setForm(EMPTY_FORM)
    setModal(true)
  }

  const abrirEditar = (s) => {
    setEditando(s)
    setForm({ nombre: s.nombre, descripcion: s.descripcion ?? '' })
    setModal(true)
  }

  const cerrarModal = () => setModal(false)

  const handleGuardar = async () => {
    if (!form.nombre.trim()) { toast.error('El nombre es obligatorio'); return }
    setGuardando(true)
    try {
      if (editando) {
        await updateServicio(editando.id, form)
        toast.success('Servicio actualizado')
      } else {
        await createServicio(form)
        toast.success('Servicio creado')
      }
      cerrarModal()
      cargar()
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error al guardar')
    } finally {
      setGuardando(false)
    }
  }

  const confirmarAccion = async () => {
    if (!confirmar) return
    try {
      if (confirmar.tipo === 'desactivar') {
        await deleteServicio(confirmar.servicio.id)
        toast.success(`Servicio "${confirmar.servicio.nombre}" desactivado`)
      } else {
        await activarServicio(confirmar.servicio.id)
        toast.success(`Servicio "${confirmar.servicio.nombre}" activado`)
      }
      cargar()
    } catch {
      toast.error(`Error al ${confirmar.tipo} el servicio`)
    } finally {
      setConfirmar(null)
    }
  }

  const setField = (k, v) => setForm((p) => ({ ...p, [k]: v }))
  const nombreSobrepasa = form.nombre.length > MAX_NOMBRE

  const filtrados = useMemo(() => servicios.filter((s) => {
    if (filtroEstado === 'activos'      && !s.activo) return false
    if (filtroEstado === 'desactivados' &&  s.activo) return false
    if (busqueda && !s.nombre.toLowerCase().includes(busqueda.toLowerCase())) return false
    return true
  }), [servicios, busqueda, filtroEstado])

  return (
    <main className="page-content">
      <div className="admin-table-page section">
        <div className="container">
          <PageHeader
            titulo="Gestión de"
            subtitulo="Servicios"
            labelNuevo="+ Nuevo servicio"
            onNuevo={abrirCrear}
          />
          <TableFilters
            busqueda={busqueda}
            onBusqueda={setBusqueda}
            placeholder="Buscar por nombre..."
            filtros={[
              {
                value: filtroEstado,
                onChange: setFiltroEstado,
                opciones: [
                  { value: 'todos',        label: 'Estado: Todos' },
                  { value: 'activos',      label: 'Activos' },
                  { value: 'desactivados', label: 'Desactivados' },
                ]
              },
            ]}
          />

          {loading ? (
            <div className="loading-container"><div className="spinner" /></div>
          ) : (
            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Nombre</th>
                    <th>Descripción</th>
                    <th>Estado</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filtrados.length === 0 ? (
                    <tr><td colSpan={4} style={{ textAlign: 'center', color: '#7A6E68' }}>Sin resultados</td></tr>
                  ) : filtrados.map((s) => (
                    <tr key={s.id}>
                      <td><strong>{s.nombre}</strong></td>
                      <td style={{ maxWidth: 300, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {s.descripcion || '—'}
                      </td>
                      <td>
                        <span className={`badge badge--${s.activo ? 'confirmada' : 'cancelada'}`}>
                          {s.activo ? 'Activo' : 'Desactivado'}
                        </span>
                      </td>
                      <td>
                        <TableActionButtons botones={[
                          { label: 'Editar', variante: 'editar', onClick: () => abrirEditar(s) },
                          {
                            label: s.activo ? 'Desactivar' : 'Activar',
                            variante: s.activo ? 'desactivar' : 'activar',
                            onClick: () => setConfirmar({ tipo: s.activo ? 'desactivar' : 'activar', servicio: s }),
                          },
                        ]} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Modal: Crear / Editar servicio */}
      <Modal
        isOpen={modal}
        onClose={cerrarModal}
        title={editando ? 'Editar servicio' : 'Nuevo servicio'}
        size="md"
      >
        <div className="modal-form">
          <div className="form-group">
            <label style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Nombre *</span>
              <span style={{ fontSize: '0.78rem', color: nombreSobrepasa ? '#C0392B' : '#7A6E68', fontWeight: 400 }}>
                {form.nombre.length}/{MAX_NOMBRE}
              </span>
            </label>
            <input
              value={form.nombre}
              onChange={(e) => setField('nombre', e.target.value)}
              placeholder="Ej: Terapia Individual"
              maxLength={MAX_NOMBRE}
              style={nombreSobrepasa ? { borderColor: '#C0392B' } : undefined}
            />
            {nombreSobrepasa && (
              <span className="error-msg">Máximo {MAX_NOMBRE} caracteres</span>
            )}
          </div>

          <div className="form-group">
            <label>Descripción</label>
            <textarea
              rows={4}
              value={form.descripcion}
              onChange={(e) => setField('descripcion', e.target.value)}
              placeholder="Descripción del servicio..."
            />
          </div>

          <div className="modal-actions">
            <button className="btn-secondary" onClick={cerrarModal}>Cancelar</button>
            <button
              className="btn-primary"
              onClick={handleGuardar}
              disabled={guardando || !form.nombre.trim() || nombreSobrepasa}
            >
              {guardando ? 'Guardando...' : editando ? 'Actualizar' : 'Crear servicio'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Modal: Confirmar activar / desactivar */}
      <Modal
        isOpen={!!confirmar}
        onClose={() => setConfirmar(null)}
        title={confirmar?.tipo === 'desactivar' ? 'Desactivar servicio' : 'Activar servicio'}
        size="sm"
      >
        <div style={{ padding: '4px 0' }}>
          <p style={{ marginBottom: 20 }}>
            {confirmar?.tipo === 'desactivar'
              ? <>¿Desactivar el servicio <strong>{confirmar?.servicio?.nombre}</strong>? Dejará de aparecer disponible para los especialistas.</>
              : <>¿Activar el servicio <strong>{confirmar?.servicio?.nombre}</strong>? Volverá a estar disponible para los especialistas.</>
            }
          </p>
          <div className="modal-actions">
            <button className="btn-secondary" onClick={() => setConfirmar(null)}>Cancelar</button>
            <button
              className={confirmar?.tipo === 'desactivar' ? 'btn-danger' : 'btn-primary'}
              onClick={confirmarAccion}
            >
              {confirmar?.tipo === 'desactivar' ? 'Desactivar' : 'Activar'}
            </button>
          </div>
        </div>
      </Modal>
    </main>
  )
}
