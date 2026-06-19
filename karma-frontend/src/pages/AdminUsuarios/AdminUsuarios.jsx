import { useState, useEffect, useCallback, useRef, useMemo } from 'react'
import { useForm } from 'react-hook-form'
import {
  getAllUsuarios, updateUsuarioByAdmin, deleteUsuario, getRoles,
  toggleEstadoCuenta, resetPassword, uploadFotoPaciente,
  getEstadosCiviles, getSexoBiologico, getGenero
} from '../../services/usuarioService'
import { register as registerPaciente } from '../../services/authService'
import Modal from '../../components/Modal/Modal'
import RutInput from '../../components/RutInput/RutInput'
import EmailInput from '../../components/EmailInput/EmailInput'
import { PasswordInput, ConfirmPasswordInput } from '../../components/PasswordInput/PasswordInput'
import PageHeader from '../../components/UI/PageHeader'
import TableFilters from '../../components/UI/TableFilters'
import TableActionButtons from '../../components/UI/TableActionButtons'
import PhoneInput, { parseTelefono, combinaTelefono } from '../../components/PhoneInput/PhoneInput'
import { validarRutChileno, esMayorDe18, MAX_FECHA } from '../../validators/rutValidators'
import { reglasNombre, MAX_NOMBRE } from '../../validators/fieldValidators'
import { toast } from 'react-toastify'
import '../../styles/admin.scss'

export default function AdminUsuarios() {
  const [usuarios, setUsuarios]           = useState([])
  const [roles, setRoles]                 = useState([])
  const [estadosCiviles, setEstadosCiviles] = useState([])
  const [sexosBio, setSexosBio]           = useState([])
  const [generos, setGeneros]             = useState([])
  const [loading, setLoading]             = useState(true)
  const [busqueda, setBusqueda]           = useState('')
  const [filtroEstado, setFiltroEstado]   = useState('todos')
  const [usuarioEdit, setUsuarioEdit]     = useState(null)
  const [modalCrear, setModalCrear]       = useState(false)
  const [modalConfirm, setModalConfirm]   = useState(null)
  const [modalContrasena, setModalContrasena] = useState(null)
  const [nuevaContrasena, setNuevaContrasena] = useState('')
  const [archivoFotoEdit, setArchivoFotoEdit]   = useState(null)
  const [previewFotoEdit, setPreviewFotoEdit]   = useState(null)
  const [archivoFotoCrear, setArchivoFotoCrear] = useState(null)
  const [previewFotoCrear, setPreviewFotoCrear] = useState(null)
  const fileInputRefEdit  = useRef(null)
  const fileInputRefCrear = useRef(null)

  const { register, handleSubmit, reset, control, formState: { errors, isSubmitting } } = useForm()
  const { register: regCrear, handleSubmit: handleCrear, reset: resetCrear, control: controlCrear,
          formState: { errors: errCrear, isSubmitting: subCrear } } = useForm()

  const cargarDatos = useCallback(() => {
    setLoading(true)
    Promise.all([
      getAllUsuarios(), getRoles(),
      getEstadosCiviles(), getSexoBiologico(), getGenero()
    ])
      .then(([resU, resR, resEC, resSB, resG]) => {
        setUsuarios(resU.data.filter((u) => u.rol?.nombre === 'PACIENTE'))
        setRoles(resR.data)
        setEstadosCiviles(resEC.data)
        setSexosBio(resSB.data)
        setGeneros(resG.data)
      })
      .catch(() => toast.error('Error al cargar datos'))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => { cargarDatos() }, [cargarDatos])

  const abrirEdicion = (usuario) => {
    setUsuarioEdit(usuario)
    setArchivoFotoEdit(null)
    setPreviewFotoEdit(usuario.fotoUrl || null)
    const { codigo, numero } = parseTelefono(usuario.telefono)
    reset({
      priNombreUsuario:   usuario.priNombreUsuario   ?? '',
      segNombreUsuario:   usuario.segNombreUsuario   ?? '',
      priApellidoUsuario: usuario.priApellidoUsuario ?? '',
      segApellidoUsuario: usuario.segApellidoUsuario ?? '',
      email:              usuario.email              ?? '',
      fechaNacimiento:    usuario.fechaNacimiento    ?? '',
      rolId:              usuario.rol?.id            ?? '',
      estadoCivilId:      usuario.estadoCivil?.id    ?? '',
      sexoBiologicoId:    usuario.sexoBiologico?.id  ?? '',
      generoId:           usuario.genero?.id         ?? '',
      telefonoCodigo:     codigo,
      telefonoNumero:     numero,
    })
  }

  const cerrarModal    = () => { setUsuarioEdit(null); setArchivoFotoEdit(null); setPreviewFotoEdit(null) }
  const abrirCrear     = () => { resetCrear({}); setArchivoFotoCrear(null); setPreviewFotoCrear(null); setModalCrear(true) }
  const cerrarCrear    = () => { setModalCrear(false); setArchivoFotoCrear(null); setPreviewFotoCrear(null) }

  const handleArchivoFotoEdit = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setArchivoFotoEdit(file)
    setPreviewFotoEdit(URL.createObjectURL(file))
  }

  const handleArchivoFotoCrear = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setArchivoFotoCrear(file)
    setPreviewFotoCrear(URL.createObjectURL(file))
  }

  const onGuardar = async (data) => {
    try {
      const payload = {
        priNombreUsuario:   data.priNombreUsuario,
        segNombreUsuario:   data.segNombreUsuario   || null,
        priApellidoUsuario: data.priApellidoUsuario,
        segApellidoUsuario: data.segApellidoUsuario || null,
        email:              data.email,
        fechaNacimiento:    data.fechaNacimiento    || null,
        rolId:              Number(data.rolId),
        activo:             usuarioEdit?.activo ?? true,
        estadoCivilId:      data.estadoCivilId   ? Number(data.estadoCivilId)   : null,
        sexoBiologicoId:    data.sexoBiologicoId ? Number(data.sexoBiologicoId) : null,
        generoId:           data.generoId        ? Number(data.generoId)        : null,
        telefono:           combinaTelefono(data.telefonoCodigo, data.telefonoNumero),
      }
      const res = await updateUsuarioByAdmin(usuarioEdit.rut, payload)
      let updated = res.data

      if (archivoFotoEdit) {
        const fotoRes = await uploadFotoPaciente(usuarioEdit.rut, archivoFotoEdit)
        updated = fotoRes.data
      }

      setUsuarios((prev) =>
        prev.map((u) => (u.rut === usuarioEdit.rut ? updated : u))
          .filter((u) => u.rol?.nombre === 'PACIENTE')
      )
      toast.success('Paciente actualizado')
      cerrarModal()
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error al actualizar')
    }
  }

  const onCrear = async (data) => {
    const { confirmPassword, telefonoCodigo, telefonoNumero, ...rest } = data
    try {
      const payload = {
        ...rest,
        estadoCivilId:   rest.estadoCivilId   ? Number(rest.estadoCivilId)   : null,
        sexoBiologicoId: rest.sexoBiologicoId ? Number(rest.sexoBiologicoId) : null,
        generoId:        rest.generoId        ? Number(rest.generoId)        : null,
        telefono:        combinaTelefono(telefonoCodigo, telefonoNumero),
      }
      await registerPaciente(payload)
      if (archivoFotoCrear && rest.rut) {
        try { await uploadFotoPaciente(rest.rut, archivoFotoCrear) } catch { /* foto opcional */ }
      }
      toast.success('Paciente creado correctamente')
      cerrarCrear()
      cargarDatos()
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error al crear el paciente')
    }
  }

  const handleEliminar = async (rut) => {
    if (!window.confirm('¿Eliminar este paciente? Esta acción no se puede deshacer.')) return
    try {
      await deleteUsuario(rut)
      setUsuarios((prev) => prev.filter((u) => u.rut !== rut))
      toast.success('Paciente eliminado')
    } catch {
      toast.error('Error al eliminar')
    }
  }

  const confirmarToggle = (usuario) => {
    setModalConfirm(usuario)
  }

  const ejecutarToggle = async () => {
    const u = modalConfirm
    setModalConfirm(null)
    try {
      const res = await toggleEstadoCuenta(u.rut)
      setUsuarios((prev) => prev.map((x) => (x.rut === u.rut ? res.data : x)))
      toast.success(`Cuenta ${res.data.activo ? 'activada' : 'desactivada'}`)
    } catch {
      toast.error('Error al cambiar el estado de la cuenta')
    }
  }

  const abrirContrasena = (usuario) => {
    setModalContrasena(usuario)
    setNuevaContrasena('')
  }

  const ejecutarCambioContrasena = async () => {
    if (!nuevaContrasena || nuevaContrasena.length < 6) {
      toast.error('La contraseña debe tener al menos 6 caracteres')
      return
    }
    try {
      await resetPassword(modalContrasena.rut, { password: nuevaContrasena })
      toast.success('Contraseña actualizada')
      setModalContrasena(null)
      setNuevaContrasena('')
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error al cambiar contraseña')
    }
  }

  const filtrados = useMemo(() => usuarios.filter((u) => {
    if (filtroEstado === 'activos'    && !u.activo) return false
    if (filtroEstado === 'inactivos'  &&  u.activo) return false
    if (busqueda) {
      const q = busqueda.toLowerCase()
      const txt = `${u.priNombreUsuario ?? ''} ${u.segNombreUsuario ?? ''} ${u.priApellidoUsuario ?? ''} ${u.segApellidoUsuario ?? ''} ${u.email ?? ''} ${u.rut ?? ''}`
      if (!txt.toLowerCase().includes(q)) return false
    }
    return true
  }), [usuarios, busqueda, filtroEstado])

  return (
    <main className="page-content">
      <div className="admin-table-page section">
        <div className="container">
          <PageHeader
            titulo="Gestión de"
            subtitulo="Pacientes"
            labelNuevo="+ Nuevo paciente"
            onNuevo={abrirCrear}
          />
          <TableFilters
            busqueda={busqueda}
            onBusqueda={setBusqueda}
            placeholder="Buscar por nombre, RUT o email..."
            filtros={[
              {
                value: filtroEstado,
                onChange: setFiltroEstado,
                opciones: [
                  { value: 'todos',    label: 'Cuenta: Todos' },
                  { value: 'activos',  label: 'Cuenta activa' },
                  { value: 'inactivos',label: 'Cuenta desactivada' },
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
                    <th>RUT</th>
                    <th>Nombre</th>
                    <th>Email</th>
                    <th>Estado</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filtrados.length === 0 ? (
                    <tr><td colSpan={5} style={{ textAlign: 'center', color: '#7A6E68' }}>Sin resultados</td></tr>
                  ) : filtrados.map((u) => {
                    const nombre = [u.priNombreUsuario, u.segNombreUsuario, u.priApellidoUsuario, u.segApellidoUsuario]
                      .filter(Boolean).join(' ')
                    return (
                      <tr key={u.rut}>
                        <td>{u.rut}</td>
                        <td>{nombre}</td>
                        <td>{u.email}</td>
                        <td>
                          <span className={`badge badge--${u.activo ? 'confirmada' : 'cancelada'}`}>
                            {u.activo ? 'Activo' : 'Inactivo'}
                          </span>
                        </td>
                        <td>
                          <TableActionButtons botones={[
                            { label: 'Editar',                             variante: 'editar',                            onClick: () => abrirEdicion(u) },
                            { label: u.activo ? 'Desactivar' : 'Activar', variante: u.activo ? 'desactivar' : 'activar', onClick: () => confirmarToggle(u) },
                            { label: 'Contraseña',                         variante: 'contrasena',                        onClick: () => abrirContrasena(u) },
                            { label: 'Eliminar',                           variante: 'eliminar',                          onClick: () => handleEliminar(u.rut) },
                          ]} />
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* ── Confirmación toggle ── */}
      <Modal
        isOpen={!!modalConfirm}
        onClose={() => setModalConfirm(null)}
        title={modalConfirm?.activo ? 'Desactivar cuenta' : 'Activar cuenta'}
        size="sm"
      >
        <div className="modal-form">
          <p>
            {modalConfirm?.activo
              ? `¿Desactivar la cuenta de ${modalConfirm?.priNombreUsuario} ${modalConfirm?.priApellidoUsuario}? El paciente no podrá iniciar sesión.`
              : `¿Activar la cuenta de ${modalConfirm?.priNombreUsuario} ${modalConfirm?.priApellidoUsuario}?`
            }
          </p>
          <div className="modal-actions">
            <button className="btn-secondary" onClick={() => setModalConfirm(null)}>No</button>
            <button className="btn-primary" onClick={ejecutarToggle}>Sí, confirmar</button>
          </div>
        </div>
      </Modal>

      {/* ── Cambiar contraseña ── */}
      <Modal
        isOpen={!!modalContrasena}
        onClose={() => setModalContrasena(null)}
        title={`Cambiar contraseña — ${modalContrasena?.priNombreUsuario ?? ''}`}
        size="sm"
      >
        <div className="modal-form">
          <div className="form-group">
            <label>Nueva contraseña *</label>
            <input
              type="password"
              value={nuevaContrasena}
              onChange={(e) => setNuevaContrasena(e.target.value)}
              placeholder="Mínimo 6 caracteres"
              minLength={6}
            />
          </div>
          <div className="modal-actions">
            <button className="btn-secondary" onClick={() => setModalContrasena(null)}>Cancelar</button>
            <button className="btn-primary" onClick={ejecutarCambioContrasena}>Guardar contraseña</button>
          </div>
        </div>
      </Modal>

      {/* ── Modal editar paciente ── */}
      <Modal
        isOpen={!!usuarioEdit}
        onClose={cerrarModal}
        title={`Editar paciente — ${usuarioEdit?.rut ?? ''}`}
        size="lg"
      >
        <form className="admin-modal-form" onSubmit={handleSubmit(onGuardar)}>
          {/* Foto */}
          <div className="form-group" style={{ textAlign: 'center', marginBottom: '0.75rem' }}>
            {previewFotoEdit && (
              <img
                src={previewFotoEdit}
                alt="Foto paciente"
                style={{ width: 80, height: 80, borderRadius: '50%', objectFit: 'cover', marginBottom: 8 }}
              />
            )}
            <div>
              <button
                type="button"
                className="btn-secondary"
                style={{ fontSize: '0.78rem' }}
                onClick={() => fileInputRefEdit.current?.click()}
              >
                {previewFotoEdit ? 'Cambiar foto' : 'Subir foto'}
              </button>
              <input
                ref={fileInputRefEdit}
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={handleArchivoFotoEdit}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Primer nombre *</label>
              <input maxLength={MAX_NOMBRE} {...register('priNombreUsuario', reglasNombre({ requerido: true }))} />
              {errors.priNombreUsuario && <span className="error-msg">{errors.priNombreUsuario.message}</span>}
            </div>
            <div className="form-group">
              <label>Segundo nombre</label>
              <input maxLength={MAX_NOMBRE} {...register('segNombreUsuario', reglasNombre())} />
              {errors.segNombreUsuario && <span className="error-msg">{errors.segNombreUsuario.message}</span>}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Primer apellido *</label>
              <input maxLength={MAX_NOMBRE} {...register('priApellidoUsuario', reglasNombre({ requerido: true }))} />
              {errors.priApellidoUsuario && <span className="error-msg">{errors.priApellidoUsuario.message}</span>}
            </div>
            <div className="form-group">
              <label>Segundo apellido</label>
              <input maxLength={MAX_NOMBRE} {...register('segApellidoUsuario', reglasNombre())} />
              {errors.segApellidoUsuario && <span className="error-msg">{errors.segApellidoUsuario.message}</span>}
            </div>
          </div>

          <div className="form-row">
            <EmailInput name="email" control={control} label="Email *" error={errors.email} />
            <div className="form-group">
              <label>Fecha de nacimiento</label>
              <input type="date" max={MAX_FECHA} {...register('fechaNacimiento', {
                validate: (v) => !v || esMayorDe18(v) || 'El paciente debe ser mayor de 18 años'
              })} />
              {errors.fechaNacimiento && <span className="error-msg">{errors.fechaNacimiento.message}</span>}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Rol *</label>
              <select {...register('rolId', { required: 'Selecciona un rol' })}>
                <option value="">Seleccionar...</option>
                {roles.map((r) => <option key={r.id} value={r.id}>{r.nombre}</option>)}
              </select>
              {errors.rolId && <span className="error-msg">{errors.rolId.message}</span>}
            </div>
            <div className="form-group">
              <label>Estado civil *</label>
              <select {...register('estadoCivilId', { required: 'Selecciona el estado civil' })}>
                <option value="">Seleccionar...</option>
                {estadosCiviles.map((ec) => <option key={ec.id} value={ec.id}>{ec.nombre.replace(/_/g, ' ')}</option>)}
              </select>
              {errors.estadoCivilId && <span className="error-msg">{errors.estadoCivilId.message}</span>}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Sexo biológico *</label>
              <select {...register('sexoBiologicoId', { required: 'Selecciona el sexo biológico' })}>
                <option value="">Seleccionar...</option>
                {sexosBio.map((sb) => <option key={sb.id} value={sb.id}>{sb.nombre}</option>)}
              </select>
              {errors.sexoBiologicoId && <span className="error-msg">{errors.sexoBiologicoId.message}</span>}
            </div>
            <div className="form-group">
              <label>Género *</label>
              <select {...register('generoId', { required: 'Selecciona el género' })}>
                <option value="">Seleccionar...</option>
                {generos.map((g) => <option key={g.id} value={g.id}>{g.nombre}</option>)}
              </select>
              {errors.generoId && <span className="error-msg">{errors.generoId.message}</span>}
            </div>
          </div>

          <PhoneInput
            register={register}
            errors={errors}
            nombreCodigo="telefonoCodigo"
            nombreNumero="telefonoNumero"
            required={false}
            label="Teléfono"
          />

          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '8px' }}>
            <button type="button" className="btn-secondary" onClick={cerrarModal}>Cancelar</button>
            <button type="submit" className="btn-primary" disabled={isSubmitting}>
              {isSubmitting ? 'Guardando...' : 'Guardar cambios'}
            </button>
          </div>
        </form>
      </Modal>

      {/* ── Modal crear paciente ── */}
      <Modal
        isOpen={modalCrear}
        onClose={cerrarCrear}
        title="Nuevo paciente"
        size="lg"
      >
        <form className="admin-modal-form" onSubmit={handleCrear(onCrear)}>
          <div className="form-group">
            <label>Foto de perfil <span style={{ fontWeight: 400, color: '#7A6E68' }}>(opcional)</span></label>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
              {previewFotoCrear && (
                <img
                  src={previewFotoCrear}
                  alt="Vista previa"
                  style={{ width: 64, height: 64, borderRadius: '50%', objectFit: 'cover', border: '2px solid #E8DDD8' }}
                  onError={e => { e.target.style.display = 'none' }}
                />
              )}
              <div style={{ flex: 1 }}>
                <input
                  ref={fileInputRefCrear}
                  type="file"
                  accept="image/*"
                  onChange={handleArchivoFotoCrear}
                  style={{ display: 'none' }}
                />
                <button
                  type="button"
                  className="btn-secondary btn--sm"
                  onClick={() => fileInputRefCrear.current?.click()}
                >
                  {previewFotoCrear ? 'Cambiar foto' : 'Subir foto'}
                </button>
                {archivoFotoCrear && (
                  <span style={{ fontSize: '0.8rem', color: '#7A6E68', marginLeft: '8px' }}>
                    {archivoFotoCrear.name}
                  </span>
                )}
              </div>
            </div>
            <p style={{ fontSize: '0.78rem', color: '#7A6E68', marginTop: '4px' }}>
              Formatos: JPG, PNG, WEBP. Máx. 5 MB. La foto se guardará en la base de datos.
            </p>
          </div>

          <RutInput
            name="rut"
            control={controlCrear}
            label="RUT *"
            rules={{ required: 'El RUT es obligatorio', validate: { formato: (v) => validarRutChileno(v) || 'RUT inválido' } }}
            error={errCrear.rut}
          />

          <div className="form-row">
            <div className="form-group">
              <label>Primer nombre *</label>
              <input maxLength={MAX_NOMBRE} {...regCrear('priNombreUsuario', reglasNombre({ requerido: true }))} />
              {errCrear.priNombreUsuario && <span className="error-msg">{errCrear.priNombreUsuario.message}</span>}
            </div>
            <div className="form-group">
              <label>Segundo nombre</label>
              <input maxLength={MAX_NOMBRE} {...regCrear('segNombreUsuario', reglasNombre())} />
              {errCrear.segNombreUsuario && <span className="error-msg">{errCrear.segNombreUsuario.message}</span>}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Primer apellido *</label>
              <input maxLength={MAX_NOMBRE} {...regCrear('priApellidoUsuario', reglasNombre({ requerido: true }))} />
              {errCrear.priApellidoUsuario && <span className="error-msg">{errCrear.priApellidoUsuario.message}</span>}
            </div>
            <div className="form-group">
              <label>Segundo apellido</label>
              <input maxLength={MAX_NOMBRE} {...regCrear('segApellidoUsuario', reglasNombre())} />
              {errCrear.segApellidoUsuario && <span className="error-msg">{errCrear.segApellidoUsuario.message}</span>}
            </div>
          </div>

          <div className="form-group">
            <label>Fecha de nacimiento *</label>
            <input type="date" max={MAX_FECHA} {...regCrear('fechaNacimiento', {
              required: 'La fecha de nacimiento es obligatoria',
              validate: (v) => esMayorDe18(v) || 'El paciente debe ser mayor de 18 años'
            })} />
            {errCrear.fechaNacimiento && <span className="error-msg">{errCrear.fechaNacimiento.message}</span>}
          </div>

          <EmailInput name="email" control={controlCrear} label="Email *" placeholder="correo@ejemplo.com" error={errCrear.email} />

          <div className="form-row">
            <PasswordInput name="password" control={controlCrear} label="Contraseña *" error={errCrear.password} />
            <ConfirmPasswordInput name="confirmPassword" control={controlCrear} label="Confirmar contraseña *" error={errCrear.confirmPassword} />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Estado civil *</label>
              <select {...regCrear('estadoCivilId', { required: 'Selecciona el estado civil' })}>
                <option value="">Seleccionar...</option>
                {estadosCiviles.map((ec) => <option key={ec.id} value={ec.id}>{ec.nombre.replace(/_/g, ' ')}</option>)}
              </select>
              {errCrear.estadoCivilId && <span className="error-msg">{errCrear.estadoCivilId.message}</span>}
            </div>
            <div className="form-group">
              <label>Sexo biológico *</label>
              <select {...regCrear('sexoBiologicoId', { required: 'Selecciona el sexo biológico' })}>
                <option value="">Seleccionar...</option>
                {sexosBio.map((sb) => <option key={sb.id} value={sb.id}>{sb.nombre}</option>)}
              </select>
              {errCrear.sexoBiologicoId && <span className="error-msg">{errCrear.sexoBiologicoId.message}</span>}
            </div>
          </div>

          <div className="form-group">
            <label>Género *</label>
            <select {...regCrear('generoId', { required: 'Selecciona el género' })}>
              <option value="">Seleccionar...</option>
              {generos.map((g) => <option key={g.id} value={g.id}>{g.nombre}</option>)}
            </select>
            {errCrear.generoId && <span className="error-msg">{errCrear.generoId.message}</span>}
          </div>

          <PhoneInput
            register={regCrear}
            errors={errCrear}
            nombreCodigo="telefonoCodigo"
            nombreNumero="telefonoNumero"
            required={false}
            label="Teléfono"
          />

          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '8px' }}>
            <button type="button" className="btn-secondary" onClick={cerrarCrear}>Cancelar</button>
            <button type="submit" className="btn-primary" disabled={subCrear}>
              {subCrear ? 'Creando...' : 'Crear paciente'}
            </button>
          </div>
        </form>
      </Modal>
    </main>
  )
}
