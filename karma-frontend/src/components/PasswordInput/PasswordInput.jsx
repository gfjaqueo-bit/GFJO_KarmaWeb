import { Controller, useWatch } from 'react-hook-form'
import { reglasPasswordCrear, MIN_PASS, MAX_PASS } from '../../validators/fieldValidators'

const CONDITIONS = [
  { id: 'minLen',  label: `Mínimo ${MIN_PASS} caracteres`,         test: (v) => v.length >= MIN_PASS },
  { id: 'lower',   label: 'Al menos una letra minúscula',           test: (v) => /[a-z]/.test(v) },
  { id: 'upper',   label: 'Al menos una letra mayúscula',           test: (v) => /[A-Z]/.test(v) },
  { id: 'number',  label: 'Al menos un número',                      test: (v) => /[0-9]/.test(v) },
  { id: 'special', label: 'Al menos un carácter especial (!@#$...)', test: (v) => /[^a-zA-Z0-9\s]/.test(v) },
  { id: 'space',   label: 'Sin espacios',                            test: (v) => !/\s/.test(v) },
]

const LIST_STYLE = {
  listStyle: 'none',
  padding: '8px 0 0',
  margin: 0,
  display: 'flex',
  flexDirection: 'column',
  gap: '4px',
}

function condStyle(met) {
  return {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '0.8rem',
    color: met ? '#27AE60' : '#C0392B',
    fontWeight: met ? 500 : 400,
    transition: 'color 0.2s',
  }
}

// Campo contraseña con checklist de condiciones en tiempo real
export function PasswordInput({ name, control, label, error }) {
  return (
    <div className="form-group">
      {label && <label>{label}</label>}
      <Controller
        name={name}
        control={control}
        rules={reglasPasswordCrear}
        defaultValue=""
        render={({ field }) => {
          const val = field.value ?? ''
          return (
            <>
              <input
                ref={field.ref}
                type="password"
                value={val}
                placeholder={`Mín. ${MIN_PASS} caracteres`}
                maxLength={MAX_PASS}
                onChange={field.onChange}
                onBlur={field.onBlur}
              />
              {val.length > 0 && (
                <ul style={LIST_STYLE}>
                  {CONDITIONS.map(({ id, label: condLabel, test }) => {
                    const met = test(val)
                    return (
                      <li key={id} style={condStyle(met)}>
                        <span style={{ fontSize: '0.85rem', fontWeight: 700, minWidth: '12px' }}>
                          {met ? '✓' : '✗'}
                        </span>
                        {condLabel}
                      </li>
                    )
                  })}
                </ul>
              )}
            </>
          )
        }}
      />
      {error && <span className="error-msg">{error.message}</span>}
    </div>
  )
}

// Campo confirmar contraseña: muestra solo si coinciden o no
export function ConfirmPasswordInput({ name, control, label, error, passwordFieldName = 'password' }) {
  const watchedPassword = useWatch({ control, name: passwordFieldName })

  return (
    <div className="form-group">
      {label && <label>{label}</label>}
      <Controller
        name={name}
        control={control}
        rules={{
          required: 'Confirma tu contraseña',
          validate: (v) => v === watchedPassword || 'Las contraseñas no coinciden',
        }}
        defaultValue=""
        render={({ field }) => {
          const val = field.value ?? ''
          const hasVal = val.length > 0
          const match = hasVal && val === watchedPassword
          const noMatch = hasVal && val !== watchedPassword

          return (
            <>
              <input
                ref={field.ref}
                type="password"
                value={val}
                placeholder="Repite tu contraseña"
                maxLength={MAX_PASS}
                onChange={field.onChange}
                onBlur={field.onBlur}
                style={{
                  borderColor:  match ? '#27AE60' : noMatch ? '#C0392B' : undefined,
                  boxShadow:    match
                    ? '0 0 0 3px rgba(39,174,96,0.2)'
                    : noMatch
                      ? '0 0 0 3px rgba(192,57,43,0.2)'
                      : undefined,
                  transition: 'border-color 0.2s, box-shadow 0.2s',
                }}
              />
              {hasVal && (
                <span className="error-msg" style={{ color: match ? '#27AE60' : '#C0392B' }}>
                  {match ? '✓ Las contraseñas coinciden' : '✗ Las contraseñas no coinciden'}
                </span>
              )}
              {!hasVal && error && (
                <span className="error-msg">{error.message}</span>
              )}
            </>
          )
        }}
      />
    </div>
  )
}
