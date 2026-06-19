import { useState } from 'react'
import { Controller } from 'react-hook-form'

function calcDV(cuerpo) {
  let suma = 0
  let mult = 2
  for (let i = cuerpo.length - 1; i >= 0; i--) {
    suma += parseInt(cuerpo[i]) * mult
    mult = mult < 7 ? mult + 1 : 2
  }
  const r = suma % 11
  return r === 0 ? '0' : r === 1 ? 'K' : String(11 - r)
}

function formatearRut(raw) {
  // raw = solo dígitos + K, sin puntos ni guion
  const cuerpo = raw.slice(0, -1)
  const dv = raw.slice(-1)
  const reversed = cuerpo.split('').reverse().join('')
  const chunks = reversed.match(/.{1,3}/g) || []
  const cuerpoFormateado = chunks
    .map((c) => c.split('').reverse().join(''))
    .reverse()
    .join('.')
  return `${cuerpoFormateado}-${dv}`
}

const TECLAS_CONTROL = new Set([
  'Backspace', 'Delete', 'Tab', 'Escape', 'Enter',
  'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown',
  'Home', 'End',
])

const BORDER_VALIDO = {
  borderColor: '#27AE60',
  boxShadow: '0 0 0 3px rgba(39,174,96,0.2)',
  transition: 'border-color 0.2s, box-shadow 0.2s',
}
const BORDER_INVALIDO = {
  borderColor: '#C0392B',
  boxShadow: '0 0 0 3px rgba(192,57,43,0.2)',
  transition: 'border-color 0.2s, box-shadow 0.2s',
}
const BORDER_NEUTRO = { transition: 'border-color 0.2s, box-shadow 0.2s' }

// Uso: <RutInput name="rut" control={control} rules={{...}} error={errors.rut} label="RUT *" />
export default function RutInput({ name, control, rules, error, label }) {
  const [rutState, setRutState] = useState(null) // null | 'valid' | 'invalid'

  const borderStyle =
    rutState === 'valid' ? BORDER_VALIDO :
    rutState === 'invalid' ? BORDER_INVALIDO :
    BORDER_NEUTRO

  return (
    <div className="form-group">
      {label && <label>{label}</label>}
      <Controller
        name={name}
        control={control}
        rules={rules}
        defaultValue=""
        render={({ field }) => (
          <input
            ref={field.ref}
            value={field.value ?? ''}
            placeholder="12345678-9"
            maxLength={12}
            style={borderStyle}
            onKeyDown={(e) => {
              if (TECLAS_CONTROL.has(e.key) || e.ctrlKey || e.metaKey) return
              if (e.key === '.') { e.preventDefault(); return }
              if (/^\d$/.test(e.key) || e.key.toUpperCase() === 'K') return
              e.preventDefault()
            }}
            onChange={(e) => {
              const raw = e.target.value
                .replace(/\./g, '')
                .replace(/-/g, '')
                .replace(/[^0-9Kk]/g, '')
                .toUpperCase()
                .slice(0, 10)
              field.onChange(raw)
              setRutState(null)
            }}
            onBlur={() => {
              const raw = (field.value ?? '')
                .replace(/\./g, '')
                .replace(/-/g, '')
                .toUpperCase()

              if (!raw) {
                setRutState(null)
                field.onBlur()
                return
              }

              if (raw.length < 8) {
                setRutState('invalid')
                field.onBlur()
                return
              }

              const cuerpo = raw.slice(0, -1)
              const dv = raw.slice(-1)

              if (dv === calcDV(cuerpo)) {
                field.onChange(formatearRut(raw))
                setRutState('valid')
              } else {
                setRutState('invalid')
              }

              field.onBlur()
            }}
          />
        )}
      />
      {rutState === 'invalid' && !error && (
        <span className="error-msg">RUT inválido</span>
      )}
      {error && <span className="error-msg">{error.message}</span>}
    </div>
  )
}
