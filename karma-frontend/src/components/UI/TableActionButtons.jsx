/**
 * Grilla de botones de acción estandarizados para filas de tabla.
 *
 * Props:
 *   botones {Array} – hasta 4 botones:
 *     [{ label, variante, onClick, disabled? }]
 *
 *   Variantes disponibles:
 *     'editar' | 'activar' | 'desactivar' | 'contrasena' | 'cancelar' | 'eliminar' | 'confirmar' | 'cambiar'
 */
export default function TableActionButtons({ botones = [] }) {
  return (
    <div className="admin-actions">
      {botones.map((b, i) => (
        <button
          key={i}
          className={`admin-actions__btn admin-actions__btn--${b.variante}`}
          onClick={b.onClick}
          disabled={b.disabled}
          type="button"
        >
          {b.label}
        </button>
      ))}
    </div>
  )
}
