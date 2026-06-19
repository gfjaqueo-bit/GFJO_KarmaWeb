import { useState } from 'react'
import { Controller } from 'react-hook-form'
import { reglasEmail, MAX_EMAIL } from '../../validators/fieldValidators'

// Requiere: local@dominio.tld (mínimo 2 letras en la extensión)
// Cubre gmail, hotmail, yahoo, corporativos con cualquier extensión válida (.com, .cl, .es, ...)
const PATRON = /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9][a-zA-Z0-9.\-]*\.[a-zA-Z]{2,}$/

const esValido = (v) => PATRON.test((v ?? '').trim())

const BORDE_VALIDO = {
  borderColor: '#27AE60',
  boxShadow: '0 0 0 3px rgba(39,174,96,0.2)',
  transition: 'border-color 0.2s, box-shadow 0.2s',
}
const BORDE_INVALIDO = {
  borderColor: '#C0392B',
  boxShadow: '0 0 0 3px rgba(192,57,43,0.2)',
  transition: 'border-color 0.2s, box-shadow 0.2s',
}
const BORDE_NEUTRO = { transition: 'border-color 0.2s, box-shadow 0.2s' }

export default function EmailInput({ name, control, label, error, placeholder = 'tu@email.com' }) {
  const [estado, setEstado] = useState(null) // null | 'valid' | 'invalid'

  const bordeStyle =
    estado === 'valid'   ? BORDE_VALIDO :
    estado === 'invalid' ? BORDE_INVALIDO :
    BORDE_NEUTRO

  return (
    <div className="form-group">
      {label && <label>{label}</label>}
      <Controller
        name={name}
        control={control}
        rules={reglasEmail}
        defaultValue=""
        render={({ field }) => (
          <input
            ref={field.ref}
            type="email"
            value={field.value ?? ''}
            placeholder={placeholder}
            maxLength={MAX_EMAIL}
            style={bordeStyle}
            onChange={(e) => {
              field.onChange(e)
              setEstado(null)
            }}
            onBlur={() => {
              const val = field.value ?? ''
              if (!val) {
                setEstado(null)
                field.onBlur()
                return
              }
              setEstado(esValido(val) ? 'valid' : 'invalid')
              field.onBlur()
            }}
          />
        )}
      />
      {estado === 'invalid' && !error && (
        <span className="error-msg">Correo electrónico inválido</span>
      )}
      {error && <span className="error-msg">{error.message}</span>}
    </div>
  )
}
