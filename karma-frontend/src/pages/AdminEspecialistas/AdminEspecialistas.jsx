import { useState, useEffect, useCallback, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { getAllAdmin, updatePerfil, updateTarifa, uploadFoto } from '../../services/especialistaService'
import { updateUsuarioByAdmin, deleteUsuario, toggleEstadoCuenta, resetPassword } from '../../services/usuarioService'
import { registerEspecialista } from '../../services/authService'
import Modal from '../../components/Modal/Modal'
import RutInput from '../../components/RutInput/RutInput'
import EmailInput from '../../components/EmailInput/EmailInput'
import { PasswordInput, ConfirmPasswordInput } from '../../components/PasswordInput/PasswordInput'
import PageHeader from '../../components/UI/PageHeader'
import TableFilters from '../../components/UI/TableFilters'
import TableActionButtons from '../../components/UI/TableActionButtons'
import PhoneInput, { parseTelefono, combinaTelefono } from '../../components/PhoneInput/PhoneInput'
import { validarRutChileno, esMayorDe18, MAX_FECHA } from '../../validators/rutValidators'
import { reglasNombre, noSoloEspacios, MAX_NOMBRE } from '../../validators/fieldValidators'
import { toast } from 'react-toastify'
import '../../styles/admin.scss'

const TARIFAS_DEFECTO = {
  valorTerapiaIndividualFonasa:      50000,
  valorTerapiaIndividualIsapre:      70000,
  valorTerapiaIndividualParticular:  65000,
  valorTerapiaFamiliarFonasa:        65000,
  valorTerapiaFamiliarIsapre:        90000,
  valorTerapiaFamiliarParticular:    90000,
}

const INIT_TARIFA = {
  tieneIndFonasa:     false, valorTerapiaIndividualFonasa:     TARIFAS_DEFECTO.valorTerapiaIndividualFonasa,
  tieneIndIsapre:     false, valorTerapiaIndividualIsapre:     TARIFAS_DEFECTO.valorTerapiaIndividualIsapre,
  tieneIndParticular: false, valorTerapiaIndividualParticular: TARIFAS_DEFECTO.valorTerapiaIndividualParticular,
  tieneFamFonasa:     false, valorTerapiaFamiliarFonasa:       TARIFAS_DEFECTO.valorTerapiaFamiliarFonasa,
  tieneFamIsapre:     false, valorTerapiaFamiliarIsapre:       TARIFAS_DEFECTO.valorTerapiaFamiliarIsapre,
  tieneFamParticular: false, valorTerapiaFamiliarParticular:   TARIFAS_DEFECTO.valorTerapiaFamiliarParticular,
}

const TARIFA_ITEMS = [
  { checkKey: 'tieneIndFonasa',     valKey: 'valorTerapiaIndividualFonasa',     label: 'Terapia individual FONASA'      },
  { checkKey: 'tieneIndIsapre',     valKey: 'valorTerapiaIndividualIsapre',     label: 'Terapia individual ISAPRE'      },
  { checkKey: 'tieneIndParticular', valKey: 'valorTerapiaIndividualParticular', label: 'Terapia individual Particular'  },
  { checkKey: 'tieneFamFonasa',     valKey: 'valorTerapiaFamiliarFonasa',       label: 'Terapia familiar FONASA'        },
  { checkKey: 'tieneFamIsapre',     valKey: 'valorTerapiaFamiliarIsapre',       label: 'Terapia familiar ISAPRE'        },
  { checkKey: 'tieneFamParticular', valKey: 'valorTerapiaFamiliarParticular',   label: 'Terapia familiar Particular'    },
]

function TarifaSection({ tarifa, setTarifa }) {
  return (
    <div style={{ border: '1px solid #E8DDD8', borderRadius: '8px', padding: '14px 16px', background: '#FDFAF8' }}>
      <p style={{ fontSize: '13px', color: '#7A6E68', marginBottom: '12px', lineHeight: '1.4' }}>
        Selecciona al menos un tipo de tarifa. Los valores se precargan con los del centro y pueden modificarse (en CLP).
      </p>
      {TARIFA_ITEMS.map(({ checkKey, valKey, label }) => (
        <div key={checkKey} style={{ marginBottom: '10px' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontWeight: 500, fontSize: '14px' }}>
            <input
              type="checkbox"
              checked={tarifa[checkKey]}
              onChange={() => setTarifa(p => ({ ...p, [checkKey]: !p[checkKey] }))}
            />
            {label}
          </label>
          {tarifa[checkKey] && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '6px', marginLeft: '24px' }}>
              <span style={{ color: '#7A6E68', fontWeight: 600 }}>$</span>
              <input
                type="number"
                min={0}
                step={1000}
                value={tarifa[valKey]}
                onChange={(e) => setTarifa(p => ({ ...p, [valKey]: Number(e.target.value) || 0 }))}
                style={{ width: '160px' }}
              />
              <span style={{ color: '#7A6E68', fontSize: '13px' }}>CLP</span>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

export default function AdminEspecialistas() {
  const [especialistas, setEspecialistas] = useState([])
  const [loading, setLoading] = useState(true)
  const [busqueda, setBusqueda] = useState('')
  const [especialistaEdit, setEspecialistaEdit] = useState(null)
  const [modalCrear, setModalCrear] = useState(false)
  const [tarifaEdit, setTarifaEdit] = useState(INIT_TARIFA)
  const [tarifaCrear, setTarifaCrear] = useState(INIT_TARIFA)
  const [archivoFoto, setArchivoFoto]           = useState(null)
  const [previewFoto, setPreviewFoto]           = useState(null)
  const fileInputRef                            = useRef(null)
  const [archivoFotoCrear, setArchivoFotoCrear] = useState(null)
  const [previewFotoCrear, setPreviewFotoCrear] = useState(null)
  const fileInputRefCrear                       = useRef(null)
  const [filtroEstadoCuenta, setFiltroEstadoCuenta] = useState('todos')
  const [filtroEstadoPerfil, setFiltroEstadoPerfil] = useState('todos')
  const [modalConfirm, setModalConfirm]         = useState(null)
  const [modalContrasena, setModalContrasena]   = useState(null)
  const [nuevaContrasena, setNuevaContrasena]   = useState('')

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isSubmitting }
  } = useForm()

  const {
    register: regCrear,
    handleSubmit: handleCrear,
    reset: resetCrear,
    control: controlCrear,
    formState: { errors: errCrear, isSubmitting: subCrear }
  } = useForm()

  const cargarDatos = useCallback(() => {
    setLoading(true)
    getAllAdmin()
      .then((res) => setEspecialistas(res.data))
      .catch(() => toast.error('Error al cargar datos'))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => { cargarDatos() }, [cargarDatos])

  const handleArchivoFoto = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setArchivoFoto(file)
    setPreviewFoto(URL.createObjectURL(file))
  }

  const handleArchivoFotoCrear = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setArchivoFotoCrear(file)
    setPreviewFotoCrear(URL.createObjectURL(file))
  }

  const abrirEdicion = (esp) => {
    setEspecialistaEdit(esp)
    setArchivoFoto(null)
    setPreviewFoto(esp.fotoUrl && !esp.fotoUrl.includes('placeholder') ? esp.fotoUrl : null)
    const u = esp.usuario ?? {}
    const { codigo, numero } = parseTelefono(u.telefono)
    reset({
      priNombreUsuario:   u.priNombreUsuario   ?? '',
      segNombreUsuario:   u.segNombreUsuario   ?? '',
      priApellidoUsuario: u.priApellidoUsuario ?? '',
      segApellidoUsuario: u.segApellidoUsuario ?? '',
      email:              u.email ?? '',
      fechaNacimiento:    u.fechaNacimiento ?? '',
      rolId:              u.rol?.id ?? '',
      titulo:             esp.titulo ?? '',
      descripcionCorta:   esp.descripcionCorta ?? '',
      descripcionLarga:   esp.descripcionLarga ?? '',
      aniosExperiencia:   esp.aniosExperiencia ?? '',
      fotoUrl:            esp.fotoUrl ?? '',
      activoPerfil:       esp.activo ?? true,
      telefonoCodigo:     codigo,
      telefonoNumero:     numero,
    })
    setTarifaEdit({
      tieneIndFonasa:     esp.valorTerapiaIndividualFonasa     != null,
      valorTerapiaIndividualFonasa:     esp.valorTerapiaIndividualFonasa     ?? TARIFAS_DEFECTO.valorTerapiaIndividualFonasa,
      tieneIndIsapre:     esp.valorTerapiaIndividualIsapre     != null,
      valorTerapiaIndividualIsapre:     esp.valorTerapiaIndividualIsapre     ?? TARIFAS_DEFECTO.valorTerapiaIndividualIsapre,
      tieneIndParticular: esp.valorTerapiaIndividualParticular != null,
      valorTerapiaIndividualParticular: esp.valorTerapiaIndividualParticular ?? TARIFAS_DEFECTO.valorTerapiaIndividualParticular,
      tieneFamFonasa:     esp.valorTerapiaFamiliarFonasa       != null,
      valorTerapiaFamiliarFonasa:       esp.valorTerapiaFamiliarFonasa       ?? TARIFAS_DEFECTO.valorTerapiaFamiliarFonasa,
      tieneFamIsapre:     esp.valorTerapiaFamiliarIsapre       != null,
      valorTerapiaFamiliarIsapre:       esp.valorTerapiaFamiliarIsapre       ?? TARIFAS_DEFECTO.valorTerapiaFamiliarIsapre,
      tieneFamParticular: esp.valorTerapiaFamiliarParticular   != null,
      valorTerapiaFamiliarParticular:   esp.valorTerapiaFamiliarParticular   ?? TARIFAS_DEFECTO.valorTerapiaFamiliarParticular,
    })
  }

  const cerrarModal = () => {
    setEspecialistaEdit(null)
    setArchivoFoto(null)
    setPreviewFoto(null)
  }

  const abrirCrear = () => {
    resetCrear({})
    setTarifaCrear(INIT_TARIFA)
    setArchivoFotoCrear(null)
    setPreviewFotoCrear(null)
    setModalCrear(true)
  }

  const cerrarCrear = () => {
    setModalCrear(false)
    setArchivoFotoCrear(null)
    setPreviewFotoCrear(null)
  }

  const buildTarifaPayload = (tarifa) => ({
    valorTerapiaIndividualFonasa:     tarifa.tieneIndFonasa     ? (Number(tarifa.valorTerapiaIndividualFonasa)     || null) : null,
    valorTerapiaIndividualIsapre:     tarifa.tieneIndIsapre     ? (Number(tarifa.valorTerapiaIndividualIsapre)     || null) : null,
    valorTerapiaIndividualParticular: tarifa.tieneIndParticular ? (Number(tarifa.valorTerapiaIndividualParticular) || null) : null,
    valorTerapiaFamiliarFonasa:       tarifa.tieneFamFonasa     ? (Number(tarifa.valorTerapiaFamiliarFonasa)       || null) : null,
    valorTerapiaFamiliarIsapre:       tarifa.tieneFamIsapre     ? (Number(tarifa.valorTerapiaFamiliarIsapre)       || null) : null,
    valorTerapiaFamiliarParticular:   tarifa.tieneFamParticular ? (Number(tarifa.valorTerapiaFamiliarParticular)   || null) : null,
  })

  const tarifaTieneAlMenosUno = (t) =>
    t.tieneIndFonasa || t.tieneIndIsapre || t.tieneIndParticular ||
    t.tieneFamFonasa || t.tieneFamIsapre || t.tieneFamParticular

  const onGuardar = async (data) => {
    if (!tarifaTieneAlMenosUno(tarifaEdit)) {
      toast.error('Debe seleccionar al menos un tipo de tarifa')
      return
    }
    try {
      const accountPayload = {
        priNombreUsuario:   data.priNombreUsuario,
        segNombreUsuario:   data.segNombreUsuario   || null,
        priApellidoUsuario: data.priApellidoUsuario,
        segApellidoUsuario: data.segApellidoUsuario || null,
        email:              data.email,
        fechaNacimiento:    data.fechaNacimiento    || null,
        rolId:              Number(data.rolId),
        activo:             especialistaEdit?.usuario?.activo ?? true,
        telefono:           combinaTelefono(data.telefonoCodigo, data.telefonoNumero),
      }
      const profilePayload = {
        titulo:             data.titulo             || null,
        descripcionCorta:   data.descripcionCorta   || null,
        descripcionLarga:   data.descripcionLarga   || null,
        aniosExperiencia:   data.aniosExperiencia ? Number(data.aniosExperiencia) : null,
        fotoUrl:            data.fotoUrl            || null,
        activo:             data.activoPerfil === true || data.activoPerfil === 'true',
      }

      await updateUsuarioByAdmin(especialistaEdit.usuario.rut, accountPayload)
      await updatePerfil(especialistaEdit.id, profilePayload)
      await updateTarifa(especialistaEdit.id, buildTarifaPayload(tarifaEdit))
      if (archivoFoto) {
        await uploadFoto(especialistaEdit.id, archivoFoto)
      }

      toast.success('Especialista actualizado')
      cerrarModal()
      cargarDatos()
    } catch (err) {
      const msg = err.response?.data?.error || 'Error al actualizar'
      toast.error(msg)
    }
  }

  const onCrear = async (data) => {
    if (!tarifaTieneAlMenosUno(tarifaCrear)) {
      toast.error('Debe seleccionar al menos un tipo de tarifa')
      return
    }
    const { confirmPassword, telefonoCodigo, telefonoNumero, ...payload } = data
    payload.aniosExperiencia = payload.aniosExperiencia ? Number(payload.aniosExperiencia) : null
    payload.telefono = combinaTelefono(telefonoCodigo, telefonoNumero)
    payload.tarifa = buildTarifaPayload(tarifaCrear)
    try {
      const resp = await registerEspecialista(payload)
      if (archivoFotoCrear && resp.data?.especialistaId) {
        try {
          await uploadFoto(resp.data.especialistaId, archivoFotoCrear)
        } catch {
          toast.warning('Especialista creado, pero no se pudo subir la foto')
        }
      }
      toast.success('Especialista creado correctamente')
      cerrarCrear()
      cargarDatos()
    } catch (err) {
      const msg = err.response?.data?.error || 'Error al crear el especialista'
      toast.error(msg)
    }
  }

  const handleEliminar = async (rut) => {
    if (!window.confirm('¿Eliminar este especialista? Esta acción no se puede deshacer.')) return
    try {
      await deleteUsuario(rut)
      setEspecialistas((prev) => prev.filter((e) => e.usuario?.rut !== rut))
      toast.success('Especialista eliminado')
    } catch {
      toast.error('Error al eliminar')
    }
  }

  const handleToggleEstado = (esp) => {
    const u = esp.usuario ?? {}
    const accion = u.activo ? 'desactivar' : 'activar'
    setModalConfirm({
      mensaje: `¿Está seguro de ${accion} la cuenta de ${u.priNombreUsuario} ${u.priApellidoUsuario}?`,
      onSi: async () => {
        setModalConfirm(null)
        try {
          await toggleEstadoCuenta(u.rut)
          toast.success(`Cuenta ${u.activo ? 'desactivada' : 'activada'} correctamente`)
          cargarDatos()
        } catch {
          toast.error('Error al cambiar el estado de la cuenta')
        }
      }
    })
  }

  const handleAbrirContrasena = (esp) => {
    setModalContrasena(esp)
    setNuevaContrasena('')
  }

  const handleCerrarContrasena = () => {
    setModalContrasena(null)
    setNuevaContrasena('')
  }

  const handleGuardarContrasena = async () => {
    if (!nuevaContrasena || nuevaContrasena.length < 6) {
      toast.error('La contraseña debe tener al menos 6 caracteres')
      return
    }
    try {
      await resetPassword(modalContrasena.usuario.rut, { password: nuevaContrasena })
      toast.success('Contraseña actualizada correctamente')
      handleCerrarContrasena()
    } catch {
      toast.error('Error al actualizar la contraseña')
    }
  }

  const filtrados = especialistas.filter((esp) => {
    const u = esp.usuario ?? {}
    if (filtroEstadoCuenta === 'activa'   && !u.activo)   return false
    if (filtroEstadoCuenta === 'inactiva' &&  u.activo)   return false
    if (filtroEstadoPerfil === 'visible'  && !esp.activo) return false
    if (filtroEstadoPerfil === 'oculto'   &&  esp.activo) return false
    if (!busqueda) return true
    const q = busqueda.toLowerCase()
    const texto = [
      u.priNombreUsuario, u.segNombreUsuario,
      u.priApellidoUsuario, u.segApellidoUsuario,
      u.email, u.rut, esp.titulo
    ].filter(Boolean).join(' ')
    return texto.toLowerCase().includes(q)
  })

  return (
    <main className="page-content">
      <div className="admin-table-page section">
        <div className="container">
          <PageHeader
            titulo="Gestión de"
            subtitulo="Especialistas"
            labelNuevo="+ Nuevo especialista"
            onNuevo={abrirCrear}
          />
          <TableFilters
            busqueda={busqueda}
            onBusqueda={setBusqueda}
            placeholder="Buscar por nombre, RUT, email o título..."
            filtros={[
              {
                value: filtroEstadoCuenta,
                onChange: setFiltroEstadoCuenta,
                opciones: [
                  { value: 'todos',    label: 'Cuenta: Todos' },
                  { value: 'activa',   label: 'Cuenta activa' },
                  { value: 'inactiva', label: 'Cuenta desactivada' },
                ]
              },
              {
                value: filtroEstadoPerfil,
                onChange: setFiltroEstadoPerfil,
                opciones: [
                  { value: 'todos',   label: 'Perfil: Todos' },
                  { value: 'visible', label: 'Perfil visible' },
                  { value: 'oculto',  label: 'Perfil oculto' },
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
                    <th>Título</th>
                    <th>Exp.</th>
                    <th>Cuenta</th>
                    <th>Perfil</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filtrados.length === 0 ? (
                    <tr>
                      <td colSpan={8} style={{ textAlign: 'center', color: '#7A6E68' }}>
                        Sin resultados
                      </td>
                    </tr>
                  ) : filtrados.map((esp) => {
                    const u = esp.usuario ?? {}
                    const nombre = [u.priNombreUsuario, u.segNombreUsuario, u.priApellidoUsuario, u.segApellidoUsuario]
                      .filter(Boolean).join(' ')
                    return (
                      <tr key={esp.id}>
                        <td>{u.rut}</td>
                        <td>{nombre}</td>
                        <td>{u.email}</td>
                        <td style={{ maxWidth: '180px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {esp.titulo ?? '—'}
                        </td>
                        <td>{esp.aniosExperiencia != null ? `${esp.aniosExperiencia} años` : '—'}</td>
                        <td>
                          <span className={`badge badge--${u.activo ? 'confirmada' : 'cancelada'}`}>
                            {u.activo ? 'Activa' : 'Inactiva'}
                          </span>
                        </td>
                        <td>
                          <span className={`badge badge--${esp.activo ? 'confirmada' : 'cancelada'}`}>
                            {esp.activo ? 'Visible' : 'Oculto'}
                          </span>
                        </td>
                        <td>
                          <TableActionButtons botones={[
                            { label: 'Editar',                                    variante: 'editar',                              onClick: () => abrirEdicion(esp) },
                            { label: u.activo ? 'Desactivar' : 'Activar',        variante: u.activo ? 'desactivar' : 'activar',   onClick: () => handleToggleEstado(esp) },
                            { label: 'Contraseña',                                variante: 'contrasena',                          onClick: () => handleAbrirContrasena(esp) },
                            { label: 'Eliminar',                                  variante: 'eliminar',                            onClick: () => handleEliminar(u.rut) },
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

      {/* ── Modal editar especialista ── */}
      <Modal
        isOpen={!!especialistaEdit}
        onClose={cerrarModal}
        title={`Editar especialista — ${especialistaEdit?.usuario?.rut ?? ''}`}
        size="lg"
      >
        <form className="admin-modal-form" onSubmit={handleSubmit(onGuardar)}>
          <p style={{ fontWeight: 600, color: '#5C3D2E', marginBottom: '8px' }}>Datos de cuenta</p>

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
            <EmailInput
              name="email"
              control={control}
              label="Email *"
              error={errors.email}
            />
            <div className="form-group">
              <label>Fecha de nacimiento</label>
              <input type="date" max={MAX_FECHA} {...register('fechaNacimiento', {
                validate: (v) => !v || esMayorDe18(v) || 'El especialista debe ser mayor de 18 años'
              })} />
              {errors.fechaNacimiento && <span className="error-msg">{errors.fechaNacimiento.message}</span>}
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

          <input type="hidden" {...register('rolId')} />

          <p style={{ fontWeight: 600, color: '#5C3D2E', margin: '16px 0 8px' }}>Perfil profesional</p>

          <div className="form-group">
            <label>Título profesional</label>
            <input maxLength={150} placeholder="Ej: Psicólogo Clínico, Mg. Psicología" {...register('titulo', {
              maxLength: { value: 150, message: 'Máx. 150 caracteres' },
              validate: { noEspacios: noSoloEspacios }
            })} />
            {errors.titulo && <span className="error-msg">{errors.titulo.message}</span>}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Años de experiencia</label>
              <input type="number" min={0} max={60} {...register('aniosExperiencia', {
                min: { value: 0, message: 'Mínimo 0' },
                max: { value: 60, message: 'Máximo 60' }
              })} />
              {errors.aniosExperiencia && <span className="error-msg">{errors.aniosExperiencia.message}</span>}
            </div>
            <div className="form-group">
              <label>Perfil visible en plataforma</label>
              <select {...register('activoPerfil')}>
                <option value={true}>Visible</option>
                <option value={false}>Oculto</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Descripción corta</label>
            <input maxLength={500} placeholder="Breve presentación del especialista..." {...register('descripcionCorta', {
              maxLength: { value: 500, message: 'Máx. 500 caracteres' },
              validate: { noEspacios: noSoloEspacios }
            })} />
            {errors.descripcionCorta && <span className="error-msg">{errors.descripcionCorta.message}</span>}
          </div>

          <div className="form-group">
            <label>Descripción larga</label>
            <textarea
              rows={4}
              maxLength={3000}
              placeholder="Descripción detallada del especialista..."
              {...register('descripcionLarga', {
                maxLength: { value: 3000, message: 'Máx. 3000 caracteres' },
                validate: { noEspacios: noSoloEspacios }
              })}
              style={{ resize: 'vertical' }}
            />
            {errors.descripcionLarga && <span className="error-msg">{errors.descripcionLarga.message}</span>}
          </div>

          <div className="form-group">
            <label>Foto de perfil (especialista)</label>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
              {previewFoto && (
                <img
                  src={previewFoto}
                  alt="Vista previa"
                  style={{ width: 64, height: 64, borderRadius: '50%', objectFit: 'cover', border: '2px solid #E8DDD8' }}
                  onError={e => { e.target.style.display = 'none' }}
                />
              )}
              <div style={{ flex: 1 }}>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleArchivoFoto}
                  style={{ display: 'none' }}
                />
                <button
                  type="button"
                  className="btn-secondary btn--sm"
                  onClick={() => fileInputRef.current?.click()}
                >
                  {previewFoto ? 'Cambiar foto' : 'Subir foto'}
                </button>
                {archivoFoto && (
                  <span style={{ fontSize: '0.8rem', color: '#7A6E68', marginLeft: '8px' }}>
                    {archivoFoto.name}
                  </span>
                )}
              </div>
            </div>
            <p style={{ fontSize: '0.78rem', color: '#7A6E68', marginTop: '4px' }}>
              Formatos: JPG, PNG, WEBP. Máx. 5 MB. La foto se guardará en la base de datos.
            </p>
          </div>

          <p style={{ fontWeight: 600, color: '#5C3D2E', margin: '16px 0 8px' }}>Tarifas</p>
          <TarifaSection tarifa={tarifaEdit} setTarifa={setTarifaEdit} />

          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '16px' }}>
            <button type="button" className="btn-secondary" onClick={cerrarModal}>Cancelar</button>
            <button type="submit" className="btn-primary" disabled={isSubmitting}>
              {isSubmitting ? 'Guardando...' : 'Guardar cambios'}
            </button>
          </div>
        </form>
      </Modal>

      {/* ── Modal crear especialista ── */}
      <Modal
        isOpen={modalCrear}
        onClose={cerrarCrear}
        title="Nuevo especialista"
        size="lg"
      >
        <form className="admin-modal-form" onSubmit={handleCrear(onCrear)}>
          <RutInput
            name="rut"
            control={controlCrear}
            label="RUT *"
            rules={{
              required: 'El RUT es obligatorio',
              validate: { formato: (v) => validarRutChileno(v) || 'RUT inválido' }
            }}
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
              validate: (v) => esMayorDe18(v) || 'El especialista debe ser mayor de 18 años'
            })} />
            {errCrear.fechaNacimiento && <span className="error-msg">{errCrear.fechaNacimiento.message}</span>}
          </div>

          <PhoneInput
            register={regCrear}
            errors={errCrear}
            nombreCodigo="telefonoCodigo"
            nombreNumero="telefonoNumero"
            required={false}
            label="Teléfono"
          />

          <EmailInput
            name="email"
            control={controlCrear}
            label="Email *"
            placeholder="correo@ejemplo.com"
            error={errCrear.email}
          />

          <PasswordInput
            name="password"
            control={controlCrear}
            label="Contraseña *"
            error={errCrear.password}
          />
          <ConfirmPasswordInput
            name="confirmPassword"
            control={controlCrear}
            label="Confirmar contraseña *"
            error={errCrear.confirmPassword}
          />

          <div className="form-group">
            <label>Título profesional *</label>
            <input maxLength={150} placeholder="Ej: Psicólogo Clínico" {...regCrear('titulo', {
              required: 'El título profesional es obligatorio',
              maxLength: { value: 150, message: 'Máx. 150 caracteres' },
              validate: { noEspacios: noSoloEspacios }
            })} />
            {errCrear.titulo && <span className="error-msg">{errCrear.titulo.message}</span>}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Descripción corta</label>
              <input maxLength={500} placeholder="Breve presentación..." {...regCrear('descripcionCorta', {
                maxLength: { value: 500, message: 'Máx. 500 caracteres' }
              })} />
              {errCrear.descripcionCorta && <span className="error-msg">{errCrear.descripcionCorta.message}</span>}
            </div>
            <div className="form-group">
              <label>Años de experiencia</label>
              <input type="number" min={0} max={60} placeholder="0" {...regCrear('aniosExperiencia', {
                min: { value: 0, message: 'Mínimo 0' },
                max: { value: 60, message: 'Máximo 60' }
              })} />
              {errCrear.aniosExperiencia && <span className="error-msg">{errCrear.aniosExperiencia.message}</span>}
            </div>
          </div>

          <div className="form-group">
            <label>Descripción larga</label>
            <textarea
              rows={3}
              maxLength={3000}
              placeholder="Descripción detallada del especialista..."
              {...regCrear('descripcionLarga', {
                maxLength: { value: 3000, message: 'Máx. 3000 caracteres' }
              })}
              style={{ resize: 'vertical' }}
            />
            {errCrear.descripcionLarga && <span className="error-msg">{errCrear.descripcionLarga.message}</span>}
          </div>

          <div className="form-group">
            <label>Foto de perfil</label>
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

          <p style={{ fontWeight: 600, color: '#5C3D2E', margin: '16px 0 8px' }}>Tarifas</p>
          <TarifaSection tarifa={tarifaCrear} setTarifa={setTarifaCrear} />

          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '16px' }}>
            <button type="button" className="btn-secondary" onClick={cerrarCrear}>Cancelar</button>
            <button type="submit" className="btn-primary" disabled={subCrear}>
              {subCrear ? 'Creando...' : 'Crear especialista'}
            </button>
          </div>
        </form>
      </Modal>

      {/* ── Modal confirmación Activar/Desactivar ── */}
      <Modal
        isOpen={!!modalConfirm}
        onClose={() => setModalConfirm(null)}
        title="Confirmar acción"
        size="sm"
      >
        <div style={{ padding: '8px 0' }}>
          <p style={{ marginBottom: '20px', color: '#3D2B1F' }}>{modalConfirm?.mensaje}</p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
            <button className="btn-secondary" onClick={() => setModalConfirm(null)}>No</button>
            <button className="btn-primary" onClick={modalConfirm?.onSi}>Sí, continuar</button>
          </div>
        </div>
      </Modal>

      {/* ── Modal cambiar contraseña ── */}
      <Modal
        isOpen={!!modalContrasena}
        onClose={handleCerrarContrasena}
        title="Cambiar contraseña"
        size="sm"
      >
        <div style={{ padding: '8px 0' }}>
          <p style={{ marginBottom: '12px', color: '#7A6E68', fontSize: '14px' }}>
            Establece una contraseña genérica para{' '}
            <strong>
              {modalContrasena?.usuario?.priNombreUsuario} {modalContrasena?.usuario?.priApellidoUsuario}
            </strong>.
            El especialista deberá cambiarla al ingresar.
          </p>
          <div className="form-group">
            <label>Nueva contraseña *</label>
            <input
              type="text"
              value={nuevaContrasena}
              onChange={(e) => setNuevaContrasena(e.target.value)}
              placeholder="Mínimo 6 caracteres"
              autoComplete="new-password"
            />
          </div>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '16px' }}>
            <button className="btn-secondary" onClick={handleCerrarContrasena}>Cancelar</button>
            <button
              className="btn-primary"
              onClick={handleGuardarContrasena}
              disabled={!nuevaContrasena || nuevaContrasena.length < 6}
            >
              Guardar contraseña
            </button>
          </div>
        </div>
      </Modal>
    </main>
  )
}
