// ─── Espacios ────────────────────────────────────────────────────────────────

export const noSoloEspacios = (v) => !v || v.trim().length > 0 || 'No puede contener solo espacios'

// ─── Nombres y apellidos ──────────────────────────────────────────────────────
// Máximo 20 caracteres cada uno

export const MAX_NOMBRE = 20

/**
 * Reglas react-hook-form para campos de nombre o apellido.
 * @param {{ requerido?: boolean, mensaje?: string }} opciones
 */
export function reglasNombre({ requerido = false, mensaje = 'Obligatorio' } = {}) {
  return {
    ...(requerido ? { required: mensaje } : {}),
    maxLength: { value: MAX_NOMBRE, message: `Máximo ${MAX_NOMBRE} caracteres` },
    validate: { noEspacios: noSoloEspacios },
  }
}

// ─── Correo electrónico ───────────────────────────────────────────────────────
// Máximo 40 caracteres, formato válido con @

export const MAX_EMAIL = 40

// Requiere: local@dominio.tld — cubre gmail, hotmail, yahoo, corporativos, etc.
const PATRON_EMAIL = /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9][a-zA-Z0-9.\-]*\.[a-zA-Z]{2,}$/

export const reglasEmail = {
  required: 'El email es obligatorio',
  maxLength: { value: MAX_EMAIL, message: `Máximo ${MAX_EMAIL} caracteres` },
  pattern: { value: PATRON_EMAIL, message: 'Ingresa un correo electrónico válido' },
  validate: { noEspacios: noSoloEspacios },
}

// ─── Contraseña ───────────────────────────────────────────────────────────────

export const MIN_PASS = 12
export const MAX_PASS = 30

/**
 * Reglas estrictas para CREAR contraseña (registro y paneles de admin).
 * Mínimo 12 | máximo 30 | sin espacios | mayúscula | minúscula | número | carácter especial.
 */
export const reglasPasswordCrear = {
  required: 'La contraseña es obligatoria',
  minLength: { value: MIN_PASS, message: `Mínimo ${MIN_PASS} caracteres` },
  maxLength: { value: MAX_PASS, message: `Máximo ${MAX_PASS} caracteres` },
  validate: {
    sinEspacios:    (v) => !/\s/.test(v)           || 'La contraseña no puede contener espacios',
    tieneMinuscula: (v) => /[a-z]/.test(v)          || 'Debe incluir al menos una letra minúscula',
    tieneMayuscula: (v) => /[A-Z]/.test(v)          || 'Debe incluir al menos una letra mayúscula',
    tieneNumero:    (v) => /[0-9]/.test(v)          || 'Debe incluir al menos un número',
    tieneEspecial:  (v) => /[^a-zA-Z0-9\s]/.test(v) || 'Debe incluir al menos un carácter especial (!@#$...)',
  },
}

/**
 * Reglas para el campo contraseña en LOGIN.
 * Solo valida que no esté vacío — no se exige formato para no bloquear
 * usuarios con contraseñas anteriores a la nueva política.
 */
export const reglasPasswordLogin = {
  required: 'La contraseña es obligatoria',
}

/**
 * Reglas para el campo "Confirmar contraseña".
 * @param {string} password - Valor del campo contraseña principal (de watch())
 */
export const reglasConfirmPassword = (password) => ({
  required: 'Confirma tu contraseña',
  validate: (v) => v === password || 'Las contraseñas no coinciden',
})
