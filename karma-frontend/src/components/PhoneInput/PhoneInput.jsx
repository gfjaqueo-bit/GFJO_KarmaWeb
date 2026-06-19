const CODIGOS_PAIS = [
  { code: '+56',  label: '+56 🇨🇱 Chile' },
  { code: '+54',  label: '+54 🇦🇷 Argentina' },
  { code: '+55',  label: '+55 🇧🇷 Brasil' },
  { code: '+57',  label: '+57 🇨🇴 Colombia' },
  { code: '+51',  label: '+51 🇵🇪 Perú' },
  { code: '+598', label: '+598 🇺🇾 Uruguay' },
  { code: '+595', label: '+595 🇵🇾 Paraguay' },
  { code: '+593', label: '+593 🇪🇨 Ecuador' },
  { code: '+58',  label: '+58 🇻🇪 Venezuela' },
  { code: '+591', label: '+591 🇧🇴 Bolivia' },
  { code: '+1',   label: '+1 🇺🇸 EE.UU. / Canadá' },
  { code: '+34',  label: '+34 🇪🇸 España' },
  { code: '+52',  label: '+52 🇲🇽 México' },
]

export { CODIGOS_PAIS }

export function parseTelefono(telefono) {
  if (!telefono) return { codigo: '+56', numero: '' }
  for (const { code } of CODIGOS_PAIS) {
    if (telefono.startsWith(code)) {
      return { codigo: code, numero: telefono.slice(code.length) }
    }
  }
  return { codigo: '+56', numero: telefono }
}

export function combinaTelefono(codigo, numero) {
  if (!numero || numero.trim() === '') return null
  return `${codigo}${numero.trim()}`
}

export default function PhoneInput({
  register,
  errors,
  nombreCodigo = 'telefonoCodigo',
  nombreNumero  = 'telefonoNumero',
  required = false,
  label = 'Teléfono',
}) {
  const reglasNumero = {
    required: required ? 'El número de teléfono es obligatorio' : false,
    pattern:  {
      value:   /^[0-9]{1,12}$/,
      message: 'Solo dígitos, máximo 12',
    },
    maxLength: { value: 12, message: 'Máximo 12 dígitos' },
  }

  return (
    <div className="form-group">
      <label>
        {label}{' '}
        {!required && <span style={{ fontWeight: 400, color: '#7A6E68' }}>(opcional)</span>}
      </label>
      <div className="phone-field">
        <select {...register(nombreCodigo)}>
          {CODIGOS_PAIS.map(({ code, label: l }) => (
            <option key={code} value={code}>{l}</option>
          ))}
        </select>
        <input
          type="text"
          inputMode="numeric"
          maxLength={12}
          placeholder="912345678"
          {...register(nombreNumero, reglasNumero)}
          onInput={e => { e.target.value = e.target.value.replace(/[^0-9]/g, '') }}
        />
      </div>
      {errors?.[nombreNumero] && (
        <span className="error-msg">{errors[nombreNumero].message}</span>
      )}
    </div>
  )
}
