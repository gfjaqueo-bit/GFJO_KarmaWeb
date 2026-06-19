import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { getMiPerfil, updateMiPerfil, solicitarCambio, updateTarifa, uploadFoto } from '../../services/especialistaService'
import Modal from '../../components/Modal/Modal'
import { toast } from 'react-toastify'
import '../../styles/mi-perfil-especialista.scss'

const TABS = ['Editar perfil', 'Mis tarifas', 'Solicitar cambios']

function formatPrecio(v) {
  return v ? `$${Number(v).toLocaleString('es-CL')}` : '—'
}

export default function MiPerfilEspecialista() {
  const [tab, setTab] = useState(0)
  const [perfil, setPerfil] = useState(null)
  const [loading, setLoading] = useState(true)
  const [guardando, setGuardando] = useState(false)

  // Editar perfil
  const [form, setForm] = useState({
    descripcionCorta: '',
    descripcionLarga: '',
    aniosExperiencia: '',
  })
  const [archivoFoto, setArchivoFoto] = useState(null)
  const [previewFoto, setPreviewFoto] = useState(null)
  const fileInputRef = useRef(null)

  // Tarifas
  const [tarifas, setTarifas] = useState({
    valorTerapiaIndividualFonasa:     '',
    valorTerapiaIndividualIsapre:     '',
    valorTerapiaIndividualParticular: '',
    valorTerapiaFamiliarFonasa:       '',
    valorTerapiaFamiliarIsapre:       '',
    valorTerapiaFamiliarParticular:   '',
  })

  // Solicitar cambio
  const [modalSolicitud, setModalSolicitud] = useState(false)
  const [tipoSolicitud, setTipoSolicitud] = useState('Título profesional')
  const [detalleSolicitud, setDetalleSolicitud] = useState('')
  const [enviandoSolicitud, setEnviandoSolicitud] = useState(false)

  const cargar = () => {
    setLoading(true)
    getMiPerfil()
      .then(res => {
        const p = res.data
        setPerfil(p)
        setForm({
          descripcionCorta: p.descripcionCorta ?? '',
          descripcionLarga: p.descripcionLarga ?? '',
          aniosExperiencia: p.aniosExperiencia ?? '',
        })
        setPreviewFoto(p.fotoUrl && !p.fotoUrl.includes('placeholder') ? p.fotoUrl : null)
        setTarifas({
          valorTerapiaIndividualFonasa:     p.valorTerapiaIndividualFonasa     ?? '',
          valorTerapiaIndividualIsapre:     p.valorTerapiaIndividualIsapre     ?? '',
          valorTerapiaIndividualParticular: p.valorTerapiaIndividualParticular ?? '',
          valorTerapiaFamiliarFonasa:       p.valorTerapiaFamiliarFonasa       ?? '',
          valorTerapiaFamiliarIsapre:       p.valorTerapiaFamiliarIsapre       ?? '',
          valorTerapiaFamiliarParticular:   p.valorTerapiaFamiliarParticular   ?? '',
        })
      })
      .catch(() => toast.error('Error al cargar el perfil'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { cargar() }, [])

  const handleArchivoFoto = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setArchivoFoto(file)
    setPreviewFoto(URL.createObjectURL(file))
  }

  const handleGuardarPerfil = async () => {
    setGuardando(true)
    try {
      await updateMiPerfil({
        descripcionCorta: form.descripcionCorta || null,
        descripcionLarga: form.descripcionLarga || null,
        aniosExperiencia: form.aniosExperiencia ? Number(form.aniosExperiencia) : null,
      })
      if (archivoFoto) {
        await uploadFoto(perfil.id, archivoFoto)
        setArchivoFoto(null)
      }
      toast.success('Perfil actualizado correctamente')
      cargar()
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error al guardar el perfil')
    } finally {
      setGuardando(false)
    }
  }

  const handleGuardarTarifas = async (habilitados) => {
    const { indFonasa, indIsapre, indParticular, famFonasa, famIsapre, famParticular } = habilitados
    const toNum = (k) => tarifas[k] ? Number(tarifas[k]) : null
    const payload = {
      valorTerapiaIndividualFonasa:     indFonasa     ? toNum('valorTerapiaIndividualFonasa')     : null,
      valorTerapiaIndividualIsapre:     indIsapre     ? toNum('valorTerapiaIndividualIsapre')     : null,
      valorTerapiaIndividualParticular: indParticular ? toNum('valorTerapiaIndividualParticular') : null,
      valorTerapiaFamiliarFonasa:       famFonasa     ? toNum('valorTerapiaFamiliarFonasa')       : null,
      valorTerapiaFamiliarIsapre:       famIsapre     ? toNum('valorTerapiaFamiliarIsapre')       : null,
      valorTerapiaFamiliarParticular:   famParticular ? toNum('valorTerapiaFamiliarParticular')   : null,
    }
    const habilitadosConValor = Object.values(payload).some(v => v != null && v > 0)
    if (!habilitadosConValor) {
      toast.error('Debes ingresar al menos un valor de tarifa')
      return
    }
    setGuardando(true)
    try {
      await updateTarifa(perfil.id, payload)
      toast.success('Tarifas actualizadas correctamente')
      cargar()
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error al guardar las tarifas')
    } finally {
      setGuardando(false)
    }
  }

  const handleEnviarSolicitud = async () => {
    if (!detalleSolicitud.trim()) { toast.error('Ingresa el detalle del cambio solicitado'); return }
    setEnviandoSolicitud(true)
    try {
      await solicitarCambio(tipoSolicitud, detalleSolicitud)
      toast.success('Tu solicitud fue enviada al administrador')
      setModalSolicitud(false)
      setDetalleSolicitud('')
    } catch {
      toast.error('Error al enviar la solicitud')
    } finally {
      setEnviandoSolicitud(false)
    }
  }

  if (loading) return (
    <main className="page-content">
      <div className="loading-container"><div className="spinner" /></div>
    </main>
  )

  // Qué combinaciones tiene habilitadas este especialista (valor no-null en DB)
  const tieneIndFonasa     = perfil?.valorTerapiaIndividualFonasa     != null
  const tieneIndIsapre     = perfil?.valorTerapiaIndividualIsapre     != null
  const tieneIndParticular = perfil?.valorTerapiaIndividualParticular != null
  const tieneFamFonasa     = perfil?.valorTerapiaFamiliarFonasa       != null
  const tieneFamIsapre     = perfil?.valorTerapiaFamiliarIsapre       != null
  const tieneFamParticular = perfil?.valorTerapiaFamiliarParticular   != null
  const tieneInd = tieneIndFonasa || tieneIndIsapre || tieneIndParticular
  const tieneFam = tieneFamFonasa || tieneFamIsapre || tieneFamParticular

  const nombre = perfil
    ? `${perfil.usuario?.priNombreUsuario ?? ''} ${perfil.usuario?.priApellidoUsuario ?? ''}`.trim()
    : ''

  const fotoPreview = previewFoto ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(nombre)}&background=6B8F71&color=fff&size=200`

  return (
    <main className="page-content">
      <div className="mi-perf-esp section">
        <div className="container">
          <h1 className="section-title">Mi <span>Perfil</span></h1>

          {/* Header del perfil */}
          <div className="mi-perf-esp__header">
            <img src={fotoPreview} alt={nombre} className="mi-perf-esp__foto" />
            <div className="mi-perf-esp__header-info">
              <h2>{nombre}</h2>
              <p className="titulo">{perfil?.titulo}</p>
              <p className="exp">{perfil?.aniosExperiencia} años de experiencia</p>
              <Link
                to={`/equipo/${perfil?.id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary btn--sm"
                style={{ marginTop: '0.75rem', display: 'inline-flex', alignItems: 'center', gap: 6 }}
              >
                👁 Ver mi perfil como paciente
              </Link>
            </div>
            <div className="mi-perf-esp__servicios">
              <h4>Servicios asignados</h4>
              {perfil?.servicios?.length > 0 ? (
                <ul>
                  {perfil.servicios.map(es => (
                    <li key={es.id}>{es.servicio?.nombre}</li>
                  ))}
                </ul>
              ) : (
                <p style={{ fontSize: '0.85rem', color: '#7A6E68', margin: 0 }}>
                  Sin servicios asignados aún.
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
            {/* ── TAB 0: Editar perfil ─────────────────────────────── */}
            {tab === 0 && (
              <div className="mi-perf-esp__form">
                <h3>Información de perfil</h3>

                <div className="form-group">
                  <label>Foto de perfil</label>
                  <div className="foto-upload">
                    <img
                      src={fotoPreview}
                      alt="Vista previa"
                      className="foto-upload__preview"
                      onError={e => {
                        e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(nombre)}&background=6B8F71&color=fff&size=200`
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
                      <p className="foto-upload__hint">
                        JPG, PNG o WEBP · máx. 5 MB · se guarda en la base de datos
                      </p>
                    </div>
                  </div>
                </div>

                <div className="form-group">
                  <label>Años de experiencia</label>
                  <input
                    type="number"
                    min={0}
                    max={60}
                    value={form.aniosExperiencia}
                    onChange={e => setForm(p => ({ ...p, aniosExperiencia: e.target.value }))}
                  />
                </div>

                <div className="form-group">
                  <label>Descripción corta</label>
                  <textarea
                    rows={2}
                    maxLength={500}
                    placeholder="Breve descripción que aparece en las tarjetas..."
                    value={form.descripcionCorta}
                    onChange={e => setForm(p => ({ ...p, descripcionCorta: e.target.value }))}
                  />
                  <span className="char-count">{form.descripcionCorta.length}/500</span>
                </div>

                <div className="form-group">
                  <label>Descripción completa</label>
                  <textarea
                    rows={6}
                    placeholder="Texto completo que aparece en tu perfil público..."
                    value={form.descripcionLarga}
                    onChange={e => setForm(p => ({ ...p, descripcionLarga: e.target.value }))}
                  />
                </div>

                <div className="mi-perf-esp__actions">
                  <button
                    className="btn-primary"
                    onClick={handleGuardarPerfil}
                    disabled={guardando}
                  >
                    {guardando ? 'Guardando...' : 'Guardar cambios'}
                  </button>
                </div>

                <div className="mi-perf-esp__info-box">
                  <p>
                    Para cambiar tu <strong>título profesional</strong> o tus <strong>servicios</strong>,
                    usa la pestaña <strong>Solicitar cambios</strong>. Esos cambios requieren aprobación del administrador.
                  </p>
                </div>
              </div>
            )}

            {/* ── TAB 1: Mis tarifas ───────────────────────────────── */}
            {tab === 1 && (() => {
              const habilitados = {
                indFonasa:     tieneIndFonasa,
                indIsapre:     tieneIndIsapre,
                indParticular: tieneIndParticular,
                famFonasa:     tieneFamFonasa,
                famIsapre:     tieneFamIsapre,
                famParticular: tieneFamParticular,
              }
              return (
                <div className="mi-perf-esp__form">
                  <h3>Tarifas de atención</h3>
                  <p className="mi-perf-esp__subtitle">
                    Actualiza los valores de tus sesiones según los tipos de atención habilitados en tu perfil.
                  </p>

                  <div className="tarifas-grid">
                    {tieneInd && (
                      <div className="tarifa-grupo">
                        <h4>🧑 Atención Individual</h4>
                        <div className={[tieneIndFonasa, tieneIndIsapre, tieneIndParticular].filter(Boolean).length > 1 ? 'form-row' : ''}>
                          {tieneIndFonasa && (
                            <div className="form-group">
                              <label>FONASA (CLP)</label>
                              <input
                                type="number"
                                min={0}
                                placeholder="Ej: 50000"
                                value={tarifas.valorTerapiaIndividualFonasa}
                                onChange={e => setTarifas(p => ({ ...p, valorTerapiaIndividualFonasa: e.target.value }))}
                              />
                            </div>
                          )}
                          {tieneIndIsapre && (
                            <div className="form-group">
                              <label>ISAPRE (CLP)</label>
                              <input
                                type="number"
                                min={0}
                                placeholder="Ej: 65000"
                                value={tarifas.valorTerapiaIndividualIsapre}
                                onChange={e => setTarifas(p => ({ ...p, valorTerapiaIndividualIsapre: e.target.value }))}
                              />
                            </div>
                          )}
                          {tieneIndParticular && (
                            <div className="form-group">
                              <label>Particular (CLP)</label>
                              <input
                                type="number"
                                min={0}
                                placeholder="Ej: 65000"
                                value={tarifas.valorTerapiaIndividualParticular}
                                onChange={e => setTarifas(p => ({ ...p, valorTerapiaIndividualParticular: e.target.value }))}
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {tieneFam && (
                      <div className="tarifa-grupo">
                        <h4>👨‍👩‍👧 Atención Familiar</h4>
                        <div className={[tieneFamFonasa, tieneFamIsapre, tieneFamParticular].filter(Boolean).length > 1 ? 'form-row' : ''}>
                          {tieneFamFonasa && (
                            <div className="form-group">
                              <label>FONASA (CLP)</label>
                              <input
                                type="number"
                                min={0}
                                placeholder="Ej: 60000"
                                value={tarifas.valorTerapiaFamiliarFonasa}
                                onChange={e => setTarifas(p => ({ ...p, valorTerapiaFamiliarFonasa: e.target.value }))}
                              />
                            </div>
                          )}
                          {tieneFamIsapre && (
                            <div className="form-group">
                              <label>ISAPRE (CLP)</label>
                              <input
                                type="number"
                                min={0}
                                placeholder="Ej: 75000"
                                value={tarifas.valorTerapiaFamiliarIsapre}
                                onChange={e => setTarifas(p => ({ ...p, valorTerapiaFamiliarIsapre: e.target.value }))}
                              />
                            </div>
                          )}
                          {tieneFamParticular && (
                            <div className="form-group">
                              <label>Particular (CLP)</label>
                              <input
                                type="number"
                                min={0}
                                placeholder="Ej: 90000"
                                value={tarifas.valorTerapiaFamiliarParticular}
                                onChange={e => setTarifas(p => ({ ...p, valorTerapiaFamiliarParticular: e.target.value }))}
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Resumen actual — solo filas habilitadas */}
                  <div className="tarifas-resumen">
                    <p className="tarifas-resumen__titulo">Tarifas guardadas actualmente</p>
                    <div className="tarifas-resumen__grid">
                      {tieneIndFonasa && (
                        <div>
                          <span className="tarifa-label">Individual FONASA:</span>
                          <span className="tarifa-val">{formatPrecio(perfil?.valorTerapiaIndividualFonasa)}</span>
                        </div>
                      )}
                      {tieneIndIsapre && (
                        <div>
                          <span className="tarifa-label">Individual ISAPRE:</span>
                          <span className="tarifa-val">{formatPrecio(perfil?.valorTerapiaIndividualIsapre)}</span>
                        </div>
                      )}
                      {tieneIndParticular && (
                        <div>
                          <span className="tarifa-label">Individual Particular:</span>
                          <span className="tarifa-val">{formatPrecio(perfil?.valorTerapiaIndividualParticular)}</span>
                        </div>
                      )}
                      {tieneFamFonasa && (
                        <div>
                          <span className="tarifa-label">Familiar FONASA:</span>
                          <span className="tarifa-val">{formatPrecio(perfil?.valorTerapiaFamiliarFonasa)}</span>
                        </div>
                      )}
                      {tieneFamIsapre && (
                        <div>
                          <span className="tarifa-label">Familiar ISAPRE:</span>
                          <span className="tarifa-val">{formatPrecio(perfil?.valorTerapiaFamiliarIsapre)}</span>
                        </div>
                      )}
                      {tieneFamParticular && (
                        <div>
                          <span className="tarifa-label">Familiar Particular:</span>
                          <span className="tarifa-val">{formatPrecio(perfil?.valorTerapiaFamiliarParticular)}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mi-perf-esp__info-box">
                    <p>
                      Solo puedes editar los tipos de atención y convenios que tienes habilitados.
                      Para habilitar nuevos tipos (p. ej. FONASA si solo tienes ISAPRE, o agregar atención familiar),
                      usa la pestaña <strong>Solicitar cambios</strong>.
                    </p>
                  </div>

                  <div className="mi-perf-esp__actions">
                    <button
                      className="btn-primary"
                      onClick={() => handleGuardarTarifas(habilitados)}
                      disabled={guardando}
                    >
                      {guardando ? 'Guardando...' : 'Actualizar tarifas'}
                    </button>
                  </div>
                </div>
              )
            })()}

            {/* ── TAB 2: Solicitar cambios ─────────────────────────── */}
            {tab === 2 && (
              <div className="mi-perf-esp__form">
                <h3>Solicitar cambios al administrador</h3>
                <p className="mi-perf-esp__subtitle">
                  Algunos cambios en tu perfil requieren revisión y aprobación del equipo Karma.
                  Usa este formulario para solicitarlos.
                </p>

                <div className="solicitud-tipos">
                  {[
                    { tipo: 'Título profesional', desc: 'Cambiar o actualizar tu título/grado académico.' },
                    { tipo: 'Agregar servicio', desc: 'Solicitar que se añada un nuevo tipo de terapia a tu perfil.' },
                    { tipo: 'Eliminar servicio', desc: 'Solicitar que se retire un servicio de tu perfil.' },
                    { tipo: 'Información de contacto', desc: 'Actualizar email, teléfono u otro dato de contacto.' },
                    { tipo: 'Otro', desc: 'Cualquier otro cambio que necesite revisión.' },
                  ].map(({ tipo, desc }) => (
                    <div
                      key={tipo}
                      className={`solicitud-tipo-card ${tipoSolicitud === tipo ? 'solicitud-tipo-card--activo' : ''}`}
                      onClick={() => setTipoSolicitud(tipo)}
                    >
                      <strong>{tipo}</strong>
                      <p>{desc}</p>
                    </div>
                  ))}
                </div>

                <div className="form-group" style={{ marginTop: '1.5rem' }}>
                  <label>Detalle de tu solicitud para: <strong>{tipoSolicitud}</strong></label>
                  <textarea
                    rows={4}
                    placeholder="Describe con detalle qué cambio necesitas..."
                    value={detalleSolicitud}
                    onChange={e => setDetalleSolicitud(e.target.value)}
                  />
                </div>

                <div className="mi-perf-esp__info-box">
                  <p>
                    Tu solicitud será enviada al administrador por correo electrónico.
                    El equipo Karma la revisará y aplicará los cambios a la brevedad.
                  </p>
                </div>

                <div className="mi-perf-esp__actions">
                  <button
                    className="btn-primary"
                    onClick={() => setModalSolicitud(true)}
                    disabled={!detalleSolicitud.trim()}
                  >
                    Enviar solicitud
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal confirmación solicitud */}
      <Modal
        isOpen={modalSolicitud}
        onClose={() => setModalSolicitud(false)}
        title="Confirmar solicitud"
        size="sm"
      >
        <div style={{ padding: '8px 0' }}>
          <p style={{ marginBottom: 12 }}>
            Vas a enviar una solicitud de cambio de tipo <strong>{tipoSolicitud}</strong> al administrador.
          </p>
          <div style={{ background: '#EDE8E0', padding: 12, borderRadius: 8, marginBottom: 16, fontSize: '0.9rem' }}>
            {detalleSolicitud}
          </div>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
            <button className="btn-secondary" onClick={() => setModalSolicitud(false)}>Cancelar</button>
            <button className="btn-primary" onClick={handleEnviarSolicitud} disabled={enviandoSolicitud}>
              {enviandoSolicitud ? 'Enviando...' : 'Confirmar envío'}
            </button>
          </div>
        </div>
      </Modal>
    </main>
  )
}
