import { useState, useEffect, useRef } from 'react'
import { useForm } from 'react-hook-form'
import {
  getMe, updateMe, updateContactoEmergencia, uploadFotoPaciente,
  getEstadosCiviles, getSexoBiologico, getGenero
} from '../../services/usuarioService'
import PhoneInput, { parseTelefono, combinaTelefono } from '../../components/PhoneInput/PhoneInput'
import { esMayorDe18, MAX_FECHA } from '../../validators/rutValidators'
import { toast } from 'react-toastify'
import '../../styles/mi-perfil-especialista.scss'

const TABS = ['Mis datos', 'Contacto de emergencia']

function formatRut(rut) {
  if (!rut) return ''
  const sinPuntos = rut.replace(/\./g, '').replace(/\s/g, '')
  const partes = sinPuntos.split('-')
  if (partes.length === 2) {
    const cuerpo = partes[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.')
    return `${cuerpo}-${partes[1]}`
  }
  return rut
}

function calcularEdad(fechaNacimiento) {
  if (!fechaNacimiento) return null
  const hoy = new Date()
  const nac = new Date(fechaNacimiento)
  let edad = hoy.getFullYear() - nac.getFullYear()
  const m = hoy.getMonth() - nac.getMonth()
  if (m < 0 || (m === 0 && hoy.getDate() < nac.getDate())) edad--
  return edad
}

export default function MiPerfil() {
  const [tab, setTab]             = useState(0)
  const [perfil, setPerfil]       = useState(null)
  const [loading, setLoading]     = useState(true)
  const [guardando, setGuardando] = useState(false)

  const [estadosCiviles, setEstadosCiviles]   = useState([])
  const [sexosBiologicos, setSexosBiologicos] = useState([])
  const [generos, setGeneros]                 = useState([])

  const [archivoFoto, setArchivoFoto] = useState(null)
  const [previewFoto, setPreviewFoto] = useState(null)
  const fileInputRef = useRef(null)

  const {
    register: regDatos,
    handleSubmit: handleDatos,
    reset: resetDatos,
    formState: { errors: errDatos, isSubmitting: subDatos }
  } = useForm()

  const {
    register: regContacto,
    handleSubmit: handleContacto,
    reset: resetContacto,
    formState: { errors: errContacto, isSubmitting: subContacto }
  } = useForm()

  const cargar = async () => {
    setLoading(true)
    try {
      const [resMe, resEc, resSb, resG] = await Promise.all([
        getMe(),
        getEstadosCiviles(),
        getSexoBiologico(),
        getGenero(),
      ])
      const u = resMe.data
      setPerfil(u)
      setEstadosCiviles(resEc.data)
      setSexosBiologicos(resSb.data)
      setGeneros(resG.data)

      const { codigo, numero } = parseTelefono(u.telefono)
      resetDatos({
        priNombreUsuario:   u.priNombreUsuario   || '',
        segNombreUsuario:   u.segNombreUsuario   || '',
        priApellidoUsuario: u.priApellidoUsuario || '',
        segApellidoUsuario: u.segApellidoUsuario || '',
        fechaNacimiento:    u.fechaNacimiento    || '',
        estadoCivilId:      u.estadoCivil?.id    ?? '',
        sexoBiologicoId:    u.sexoBiologico?.id  ?? '',
        generoId:           u.genero?.id         ?? '',
        telefonoCodigo:     codigo,
        telefonoNumero:     numero,
      })

      if (u.contactoEmergencia) resetContacto(u.contactoEmergencia)
      setPreviewFoto(u.fotoUrl && !u.fotoUrl.includes('placeholder') ? u.fotoUrl : null)
    } catch {
      toast.error('Error al cargar el perfil')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { cargar() }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const handleArchivoFoto = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setArchivoFoto(file)
    setPreviewFoto(URL.createObjectURL(file))
  }

  const onSaveDatos = async (data) => {
    setGuardando(true)
    try {
      const payload = {
        priNombreUsuario:   data.priNombreUsuario,
        segNombreUsuario:   data.segNombreUsuario   || null,
        priApellidoUsuario: data.priApellidoUsuario,
        segApellidoUsuario: data.segApellidoUsuario || null,
        fechaNacimiento:    data.fechaNacimiento    || null,
        estadoCivilId:      data.estadoCivilId      ? Number(data.estadoCivilId)      : null,
        sexoBiologicoId:    data.sexoBiologicoId    ? Number(data.sexoBiologicoId)    : null,
        generoId:           data.generoId           ? Number(data.generoId)           : null,
        telefono:           combinaTelefono(data.telefonoCodigo, data.telefonoNumero),
      }
      await updateMe(payload)
      if (archivoFoto && perfil?.rut) {
        await uploadFotoPaciente(perfil.rut, archivoFoto)
        setArchivoFoto(null)
      }
      toast.success('Perfil actualizado correctamente')
      cargar()
    } catch {
      toast.error('Error al actualizar el perfil')
    } finally {
      setGuardando(false)
    }
  }

  const onSaveContacto = async (data) => {
    try {
      await updateContactoEmergencia(data)
      toast.success('Contacto de emergencia actualizado')
    } catch {
      toast.error('Error al actualizar el contacto')
    }
  }

  if (loading) return (
    <main className="page-content">
      <div className="loading-container"><div className="spinner" /></div>
    </main>
  )

  const nombre = perfil
    ? `${perfil.priNombreUsuario ?? ''} ${perfil.priApellidoUsuario ?? ''}`.trim()
    : ''

  const fotoPreview = previewFoto ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(nombre || 'P')}&background=6B8F71&color=fff&size=200`

  const edad = calcularEdad(perfil?.fechaNacimiento)

  return (
    <main className="page-content">
      <div className="mi-perf-esp section">
        <div className="container">
          <h1 className="section-title">Mi <span>Perfil</span></h1>

          {/* Header del perfil */}
          <div className="mi-perf-esp__header">
            <img src={fotoPreview} alt={nombre} className="mi-perf-esp__foto" />
            <div className="mi-perf-esp__header-info">
              <h2>{nombre || 'Paciente'}</h2>
              <p className="titulo">{perfil?.email}</p>
              <p className="exp">RUT: {formatRut(perfil?.rut)}</p>
            </div>
            <div className="mi-perf-esp__servicios">
              <h4>Datos personales</h4>
              <ul>
                {edad != null && <li>{edad} años</li>}
                {perfil?.telefono && <li>{perfil.telefono}</li>}
              </ul>
              {edad == null && !perfil?.telefono && (
                <p style={{ fontSize: '0.85rem', color: '#7A6E68', margin: 0 }}>
                  Completa tu perfil para ver tu información aquí.
                </p>
              )}
            </div>
          </div>

          {/* Tabs */}
          <div className="mi-perf-esp__tabs">
            {TABS.map((t, i) => (
              <button
                key={t}
                className={`mi-perf-esp__tab ${tab === i ? 'mi-perf-esp__tab--activo' : ''}`}
                onClick={() => setTab(i)}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="mi-perf-esp__body">

            {/* ── TAB 0: Mis datos ─────────────────────────────────── */}
            {tab === 0 && (
              <div className="mi-perf-esp__form">
                <h3>Información personal</h3>

                <form onSubmit={handleDatos(onSaveDatos)}>
                  {/* Foto de perfil */}
                  <div className="form-group">
                    <label>Foto de perfil</label>
                    <div className="foto-upload">
                      <img
                        src={fotoPreview}
                        alt="Vista previa"
                        className="foto-upload__preview"
                        onError={e => {
                          e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(nombre || 'P')}&background=6B8F71&color=fff&size=200`
                        }}
                      />
                      <div className="foto-upload__controls">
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
                          <span className="foto-upload__nombre">{archivoFoto.name}</span>
                        )}
                        <p className="foto-upload__hint">JPG, PNG o WEBP · máx. 5 MB</p>
                      </div>
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label>Primer nombre</label>
                      <input {...regDatos('priNombreUsuario', { required: 'Obligatorio' })} />
                      {errDatos.priNombreUsuario && <span className="error-msg">{errDatos.priNombreUsuario.message}</span>}
                    </div>
                    <div className="form-group">
                      <label>Segundo nombre <span style={{ fontWeight: 400, color: '#7A6E68' }}>(opcional)</span></label>
                      <input {...regDatos('segNombreUsuario')} />
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label>Primer apellido</label>
                      <input {...regDatos('priApellidoUsuario', { required: 'Obligatorio' })} />
                      {errDatos.priApellidoUsuario && <span className="error-msg">{errDatos.priApellidoUsuario.message}</span>}
                    </div>
                    <div className="form-group">
                      <label>Segundo apellido <span style={{ fontWeight: 400, color: '#7A6E68' }}>(opcional)</span></label>
                      <input {...regDatos('segApellidoUsuario')} />
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label>Fecha de nacimiento</label>
                      <input
                        type="date"
                        max={MAX_FECHA}
                        {...regDatos('fechaNacimiento', {
                          validate: (v) => !v || esMayorDe18(v) || 'Debes ser mayor de 18 años'
                        })}
                      />
                      {errDatos.fechaNacimiento && <span className="error-msg">{errDatos.fechaNacimiento.message}</span>}
                    </div>
                    <div className="form-group">
                      <label>Estado civil</label>
                      <select {...regDatos('estadoCivilId')}>
                        <option value="">— Selecciona —</option>
                        {estadosCiviles.map(ec => (
                          <option key={ec.id} value={ec.id}>{ec.nombre}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label>Sexo biológico</label>
                      <select {...regDatos('sexoBiologicoId')}>
                        <option value="">— Selecciona —</option>
                        {sexosBiologicos.map(sb => (
                          <option key={sb.id} value={sb.id}>{sb.nombre}</option>
                        ))}
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Género</label>
                      <select {...regDatos('generoId')}>
                        <option value="">— Selecciona —</option>
                        {generos.map(g => (
                          <option key={g.id} value={g.id}>{g.nombre}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <PhoneInput
                    register={regDatos}
                    errors={errDatos}
                    nombreCodigo="telefonoCodigo"
                    nombreNumero="telefonoNumero"
                    required={false}
                  />

                  <div className="form-row">
                    <div className="form-group">
                      <label>Email</label>
                      <input type="email" value={perfil?.email || ''} disabled />
                    </div>
                    <div className="form-group">
                      <label>RUT</label>
                      <input value={formatRut(perfil?.rut) || ''} disabled />
                    </div>
                  </div>

                  <div className="mi-perf-esp__info-box">
                    <p>Tu correo y RUT no pueden modificarse. Para cambios de datos sensibles, contacta al administrador.</p>
                  </div>

                  <div className="mi-perf-esp__actions">
                    <button type="submit" className="btn-primary" disabled={subDatos || guardando}>
                      {guardando || subDatos ? 'Guardando...' : 'Guardar cambios'}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* ── TAB 1: Contacto de emergencia ─────────────────── */}
            {tab === 1 && (
              <div className="mi-perf-esp__form">
                <h3>Contacto de emergencia</h3>
                <p className="mi-perf-esp__subtitle">
                  Persona a la que podemos contactar en caso de emergencia durante o después de una sesión.
                </p>
                <form onSubmit={handleContacto(onSaveContacto)}>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Nombre</label>
                      <input {...regContacto('nombre', { required: 'Obligatorio' })} />
                      {errContacto.nombre && <span className="error-msg">{errContacto.nombre.message}</span>}
                    </div>
                    <div className="form-group">
                      <label>Apellido</label>
                      <input {...regContacto('apellido', { required: 'Obligatorio' })} />
                      {errContacto.apellido && <span className="error-msg">{errContacto.apellido.message}</span>}
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Relación</label>
                      <input
                        {...regContacto('relacion', { required: 'Obligatorio' })}
                        placeholder="ej. Madre, Pareja, Hermano"
                      />
                      {errContacto.relacion && <span className="error-msg">{errContacto.relacion.message}</span>}
                    </div>
                    <div className="form-group">
                      <label>Teléfono</label>
                      <input {...regContacto('telefono', { required: 'Obligatorio' })} placeholder="+56 9 ..." />
                      {errContacto.telefono && <span className="error-msg">{errContacto.telefono.message}</span>}
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Email <span style={{ fontWeight: 400, color: '#7A6E68' }}>(opcional)</span></label>
                    <input type="email" {...regContacto('email')} />
                  </div>
                  <div className="mi-perf-esp__actions">
                    <button type="submit" className="btn-primary" disabled={subContacto}>
                      {subContacto ? 'Guardando...' : 'Guardar contacto'}
                    </button>
                  </div>
                </form>
              </div>
            )}

          </div>
        </div>
      </div>
    </main>
  )
}
