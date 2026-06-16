export default function KpiPanel({ solicitudes, catalogos }) {
  const total = solicitudes.length;
  const tiposSolicitud = catalogos?.tiposSolicitud || [];

  // By estado
  const porEstado = { Recibida: 0, 'En revisión': 0, Resuelta: 0 };
  solicitudes.forEach((s) => {
    if (porEstado[s.estado] !== undefined) porEstado[s.estado]++;
  });

  // By urgencia
  const porUrgencia = { Alta: 0, Media: 0, Baja: 0 };
  solicitudes.forEach((s) => {
    if (porUrgencia[s.urgencia] !== undefined) porUrgencia[s.urgencia]++;
  });

  // Alta urgencia still Recibida
  const altaRecibida = solicitudes.filter(
    (s) => s.urgencia === 'Alta' && s.estado === 'Recibida'
  ).length;

  // By tipo de solicitud
  const porTipo = {};
  tiposSolicitud.forEach((t) => {
    porTipo[t.id] = { nombre: t.nombre, count: 0 };
  });
  solicitudes.forEach((s) => {
    if (porTipo[s.tipoSolicitudId] !== undefined) {
      porTipo[s.tipoSolicitudId].count++;
    }
  });
  const tipoEntries = Object.values(porTipo);

  return (
    <div className="kpi-panel">
      {/* Por Estado */}
      <div className="kpi-group">
        <h3 className="kpi-group-title">Por Estado</h3>
        <div className="kpi-cards">
          <div className="kpi-card kpi-recibida">
            <span className="kpi-value">{porEstado['Recibida']}</span>
            <span className="kpi-label">Recibidas</span>
          </div>
          <div className="kpi-card kpi-revision">
            <span className="kpi-value">{porEstado['En revisión']}</span>
            <span className="kpi-label">En revisión</span>
          </div>
          <div className="kpi-card kpi-resuelta">
            <span className="kpi-value">{porEstado['Resuelta']}</span>
            <span className="kpi-label">Resueltas</span>
          </div>
        </div>
      </div>

      {/* Por Urgencia */}
      <div className="kpi-group">
        <h3 className="kpi-group-title">Por Urgencia</h3>
        <div className="kpi-cards">
          <div className="kpi-card kpi-alta">
            <span className="kpi-value">{porUrgencia['Alta']}</span>
            <span className="kpi-label">Alta</span>
          </div>
          <div className="kpi-card kpi-media">
            <span className="kpi-value">{porUrgencia['Media']}</span>
            <span className="kpi-label">Media</span>
          </div>
          <div className="kpi-card kpi-baja">
            <span className="kpi-value">{porUrgencia['Baja']}</span>
            <span className="kpi-label">Baja</span>
          </div>
        </div>
      </div>

      {/* Atención requerida */}
      <div className="kpi-group">
        <h3 className="kpi-group-title">Atención requerida</h3>
        <div className="kpi-cards">
          <div className="kpi-card kpi-alerta">
            <span className="kpi-value">{altaRecibida}</span>
            <span className="kpi-label">Alta urgencia sin atender</span>
          </div>
          <div className="kpi-card kpi-total">
            <span className="kpi-value">{total}</span>
            <span className="kpi-label">Total solicitudes</span>
          </div>
        </div>
      </div>

      {/* Por Tipo de Solicitud */}
      {tipoEntries.length > 0 && (
        <div className="kpi-group kpi-group-full">
          <h3 className="kpi-group-title">Por Tipo de Solicitud</h3>
          <div className="kpi-cards">
            {tipoEntries.map((t) => (
              <div key={t.nombre} className="kpi-card kpi-tipo">
                <span className="kpi-value">{t.count}</span>
                <span className="kpi-label">{t.nombre}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
