/**
 * Encabezado de página estandarizado: título + botón de acción principal.
 *
 * Props:
 *   titulo    {string} – texto principal del título
 *   subtitulo {string} – parte destacada del título (color primario)
 *   labelNuevo {string} – texto del botón (omitir para ocultar el botón)
 *   onNuevo   {fn}     – callback del botón
 */
export default function PageHeader({ titulo, subtitulo, labelNuevo, onNuevo }) {
  return (
    <div className="admin-page-header">
      <h1 className="section-title">
        {titulo} <span>{subtitulo}</span>
      </h1>
      {onNuevo && (
        <button className="btn-nuevo" onClick={onNuevo}>
          {labelNuevo}
        </button>
      )}
    </div>
  )
}
