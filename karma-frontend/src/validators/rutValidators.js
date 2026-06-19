export function esMayorDe18(fechaStr) {
  const hoy = new Date()
  const nac = new Date(fechaStr)
  let edad = hoy.getFullYear() - nac.getFullYear()
  const m = hoy.getMonth() - nac.getMonth()
  if (m < 0 || (m === 0 && hoy.getDate() < nac.getDate())) edad--
  return edad >= 18
}

const _hoy = new Date()
_hoy.setFullYear(_hoy.getFullYear() - 18)
export const MAX_FECHA = _hoy.toISOString().split('T')[0]

// Acepta con o sin puntos, con guion: 12.345.678-9 | 12345678-9 | 100000001-K
export function validarRutChileno(rut) {
  if (!rut) return false
  const limpio = rut.replace(/\./g, '').replace(/\s/g, '').toUpperCase()
  if (!/^\d{7,9}-[0-9K]$/.test(limpio)) return false
  const [cuerpo, dv] = limpio.split('-')
  let suma = 0
  let multiplo = 2
  for (let i = cuerpo.length - 1; i >= 0; i--) {
    suma += parseInt(cuerpo[i]) * multiplo
    multiplo = multiplo < 7 ? multiplo + 1 : 2
  }
  const resto = suma % 11
  const dvEsperado = resto === 0 ? '0' : resto === 1 ? 'K' : String(11 - resto)
  return dv === dvEsperado
}
