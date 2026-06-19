import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { register as registerService } from '../../services/authService'
import { getEstadosCiviles, getSexoBiologico, getGenero } from '../../services/usuarioService'
import { useAuth } from '../../hooks/useAuth'
import { toast } from 'react-toastify'
import RutInput from '../../components/RutInput/RutInput'
import EmailInput from '../../components/EmailInput/EmailInput'
import { PasswordInput, ConfirmPasswordInput } from '../../components/PasswordInput/PasswordInput'
import PhoneInput, { combinaTelefono } from '../../components/PhoneInput/PhoneInput'
import { validarRutChileno, esMayorDe18, MAX_FECHA } from '../../validators/rutValidators'
import { reglasNombre, MAX_NOMBRE } from '../../validators/fieldValidators'
import '../../styles/auth.scss'

export default function Registro() {
  const { register, handleSubmit, control, formState: { errors, isSubmitting } } = useForm()
  const { login } = useAuth()
  const navigate  = useNavigate()

  const [estadosCiviles, setEstadosCiviles] = useState([])
  const [sexosBio, setSexosBio]             = useState([])
  const [generos, setGeneros]               = useState([])

  useEffect(() => {
    Promise.all([getEstadosCiviles(), getSexoBiologico(), getGenero()])
      .then(([ec, sb, g]) => {
        setEstadosCiviles(ec.data)
        setSexosBio(sb.data)
        setGeneros(g.data)
      })
      .catch(() => toast.error('Error al cargar opciones del formulario'))
  }, [])

  const onSubmit = async (data) => {
    const { confirmPassword, telefonoCodigo, telefonoNumero, ...rest } = data
    const payload = {
      ...rest,
      estadoCivilId:   rest.estadoCivilId   ? Number(rest.estadoCivilId)   : null,
      sexoBiologicoId: rest.sexoBiologicoId ? Number(rest.sexoBiologicoId) : null,
      generoId:        rest.generoId        ? Number(rest.generoId)        : null,
      telefono:        combinaTelefono(telefonoCodigo, telefonoNumero),
    }
    try {
      const res = await registerService(payload)
      const { token, userRut, nombre, email, rol } = res.data
      login(token, { rut: userRut, nombre, email, rol })
      toast.success('¡Cuenta creada exitosamente!')
      navigate('/agendar')
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error al crear la cuenta')
    }
  }

  return (
    <div className="auth-page registro-page">
      <div className="auth-page__card">
        <div className="auth-page__logo">
          <h1>Karma</h1>
          <p>Tu Refugio Emocional</p>
        </div>

        <h2 className="auth-page__title">Crear cuenta</h2>
        <p className="auth-page__subtitle">Únete y comienza tu camino hacia el bienestar</p>

        <form className="auth-page__form" onSubmit={handleSubmit(onSubmit)}>

          <RutInput
            name="rut"
            control={control}
            label="RUT"
            rules={{
              required: 'El RUT es obligatorio',
              validate: { formato: (v) => validarRutChileno(v) || 'RUT inválido' }
            }}
            error={errors.rut}
          />

          <div className="form-row">
            <div className="form-group">
              <label>Primer nombre</label>
              <input
                placeholder="Tu primer nombre"
                maxLength={MAX_NOMBRE}
                {...register('priNombreUsuario', reglasNombre({ requerido: true, mensaje: 'El primer nombre es obligatorio' }))}
              />
              {errors.priNombreUsuario && <span className="error-msg">{errors.priNombreUsuario.message}</span>}
            </div>
            <div className="form-group">
              <label>Segundo nombre <span className="optional">(opcional)</span></label>
              <input
                placeholder="Tu segundo nombre"
                maxLength={MAX_NOMBRE}
                {...register('segNombreUsuario', reglasNombre())}
              />
              {errors.segNombreUsuario && <span className="error-msg">{errors.segNombreUsuario.message}</span>}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Primer apellido</label>
              <input
                placeholder="Tu primer apellido"
                maxLength={MAX_NOMBRE}
                {...register('priApellidoUsuario', reglasNombre({ requerido: true, mensaje: 'El primer apellido es obligatorio' }))}
              />
              {errors.priApellidoUsuario && <span className="error-msg">{errors.priApellidoUsuario.message}</span>}
            </div>
            <div className="form-group">
              <label>Segundo apellido <span className="optional">(opcional)</span></label>
              <input
                placeholder="Tu segundo apellido"
                maxLength={MAX_NOMBRE}
                {...register('segApellidoUsuario', reglasNombre())}
              />
              {errors.segApellidoUsuario && <span className="error-msg">{errors.segApellidoUsuario.message}</span>}
            </div>
          </div>

          <div className="form-group">
            <label>Fecha de nacimiento</label>
            <input
              type="date"
              max={MAX_FECHA}
              {...register('fechaNacimiento', {
                required: 'La fecha de nacimiento es obligatoria',
                validate: (v) => esMayorDe18(v) || 'Debes ser mayor de 18 años para registrarte'
              })}
            />
            {errors.fechaNacimiento && <span className="error-msg">{errors.fechaNacimiento.message}</span>}
          </div>

          <EmailInput name="email" control={control} label="Correo electrónico" error={errors.email} />

          <PasswordInput    name="password"        control={control} label="Contraseña"           error={errors.password} />
          <ConfirmPasswordInput name="confirmPassword" control={control} label="Confirmar contraseña" error={errors.confirmPassword} />

          {/* Estado civil */}
          <div className="form-group">
            <label>Estado civil *</label>
            <select {...register('estadoCivilId', { required: 'Este campo es obligatorio' })}>
              <option value="">Seleccionar...</option>
              {estadosCiviles.map((ec) => (
                <option key={ec.id} value={ec.id}>{ec.nombre.replace(/_/g, ' ')}</option>
              ))}
            </select>
            {errors.estadoCivilId && <span className="error-msg">{errors.estadoCivilId.message}</span>}
          </div>

          {/* Sexo biológico */}
          <div className="form-group">
            <label>Sexo biológico *</label>
            <select {...register('sexoBiologicoId', { required: 'Este campo es obligatorio' })}>
              <option value="">Seleccionar...</option>
              {sexosBio.map((sb) => (
                <option key={sb.id} value={sb.id}>{sb.nombre}</option>
              ))}
            </select>
            {errors.sexoBiologicoId && <span className="error-msg">{errors.sexoBiologicoId.message}</span>}
          </div>

          {/* Género */}
          <div className="form-group">
            <label>Género *</label>
            <select {...register('generoId', { required: 'Este campo es obligatorio' })}>
              <option value="">Seleccionar...</option>
              {generos.map((g) => (
                <option key={g.id} value={g.id}>{g.nombre}</option>
              ))}
            </select>
            {errors.generoId && <span className="error-msg">{errors.generoId.message}</span>}
          </div>

          {/* Teléfono */}
          <PhoneInput
            register={register}
            errors={errors}
            nombreCodigo="telefonoCodigo"
            nombreNumero="telefonoNumero"
            required={false}
            label="Teléfono"
          />

          <button type="submit" className="btn-primary submit-btn" disabled={isSubmitting}>
            {isSubmitting ? 'Creando cuenta...' : 'Crear cuenta'}
          </button>
        </form>

        <p className="auth-page__footer">
          ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
        </p>
      </div>
    </div>
  )
}
