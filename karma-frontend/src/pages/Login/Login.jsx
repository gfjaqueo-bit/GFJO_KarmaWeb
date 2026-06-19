import { useForm } from 'react-hook-form'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { login as loginService } from '../../services/authService'
import { useAuth } from '../../hooks/useAuth'
import { toast } from 'react-toastify'
import EmailInput from '../../components/EmailInput/EmailInput'
import { reglasPasswordLogin } from '../../validators/fieldValidators'
import '../../styles/auth.scss'

const ROL_REDIRECT = {
  PACIENTE:     '/mis-sesiones',
  ESPECIALISTA: '/agenda',
  ADMIN:        '/admin'
}

export default function Login() {
  const { register, handleSubmit, control, formState: { errors, isSubmitting } } = useForm()
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from?.pathname

  const onSubmit = async (data) => {
    try {
      const res = await loginService(data)
      const { token, userRut, nombre, email, rol } = res.data
      login(token, { rut: userRut, nombre, email, rol })
      toast.success(`Bienvenido/a, ${nombre}`)
      navigate(from || ROL_REDIRECT[rol] || '/', { replace: true })
    } catch (err) {
      const msg = err.response?.data?.error || 'Credenciales incorrectas'
      toast.error(msg)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-page__card">
        <button
          className="auth-page__back-btn"
          onClick={() => navigate('/')}
          aria-label="Volver al inicio"
        >
          &#8592; Inicio
        </button>

        <div className="auth-page__logo">
          <h1>Karma</h1>
          <p>Tu Refugio Emocional</p>
        </div>

        <h2 className="auth-page__title">Iniciar sesión</h2>
        <p className="auth-page__subtitle">Accede a tu espacio de bienestar</p>

        <form className="auth-page__form" onSubmit={handleSubmit(onSubmit)}>
          <EmailInput
            name="email"
            control={control}
            label="Correo electrónico"
            error={errors.email}
          />

          <div className="form-group">
            <label>Contraseña</label>
            <input
              type="password"
              placeholder="••••••••"
              {...register('password', reglasPasswordLogin)}
            />
            {errors.password && <span className="error-msg">{errors.password.message}</span>}
          </div>

          <button type="submit" className="btn-primary submit-btn" disabled={isSubmitting}>
            {isSubmitting ? 'Iniciando sesión...' : 'Iniciar sesión'}
          </button>
        </form>

        <p className="auth-page__footer">
          ¿No tienes cuenta? <Link to="/registro">Regístrate aquí</Link>
        </p>
      </div>
    </div>
  )
}
