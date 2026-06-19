/**
 * Barra de filtros estandarizada para tablas y listados.
 *
 * Props:
 *   busqueda       {string} – valor del input de búsqueda
 *   onBusqueda     {fn}     – setter (omitir para ocultar el input)
 *   placeholder    {string} – placeholder del input de búsqueda
 *   filtros        {Array}  – inputs adicionales:
 *     { type?, label?, value, onChange, opciones?, min?, max? }
 *     type: 'select' (defecto) | 'date'
 *     label: texto descriptivo que aparece encima del campo (opcional)
 *   onLimpiar      {fn}     – callback "limpiar filtros"
 *   mostrarLimpiar {bool}   – muestra el botón limpiar cuando es true
 */
export default function TableFilters({ busqueda, onBusqueda, placeholder, filtros = [], onLimpiar, mostrarLimpiar }) {
  return (
    <div className="admin-filters">
      {onBusqueda && (
        <input
          type="search"
          className="admin-filters__search"
          placeholder={placeholder || 'Buscar...'}
          value={busqueda}
          onChange={(e) => onBusqueda(e.target.value)}
        />
      )}
      {filtros.map((f, i) =>
        f.type === 'date' ? (
          <div key={i} className="admin-filters__field-wrap">
            {f.label && <span className="admin-filters__field-label">{f.label}</span>}
            <input
              type="date"
              className="admin-filters__select admin-filters__select--date"
              value={f.value}
              min={f.min}
              max={f.max}
              onChange={(e) => f.onChange(e.target.value)}
            />
          </div>
        ) : (
          <select
            key={i}
            className="admin-filters__select"
            value={f.value}
            onChange={(e) => f.onChange(e.target.value)}
          >
            {f.opciones.map((op) => (
              <option key={op.value} value={op.value}>{op.label}</option>
            ))}
          </select>
        )
      )}
      {onLimpiar && mostrarLimpiar && (
        <button type="button" className="admin-filters__limpiar" onClick={onLimpiar}>
          ✕ Limpiar
        </button>
      )}
    </div>
  )
}
