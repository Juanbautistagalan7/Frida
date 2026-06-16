import { useEffect, useState } from 'react';
import { getHistorial } from '../services/retoCApi';

function urgenciaClass(urgencia) {
  if (urgencia === 'Alta') return 'urgencia-alta';
  if (urgencia === 'Media') return 'urgencia-media';
  return 'urgencia-baja';
}

function estadoClass(estado) {
  if (estado === 'Resuelta') return 'badge-resuelta';
  if (estado === 'En revisión') return 'badge-revision';
  return 'badge-recibida';
}

function formatDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

function formatDateTime(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function InfoRow({ label, value }) {
  return (
    <div className="detalle-row">
      <span className="detalle-label">{label}</span>
      <span className="detalle-value">{value ?? '—'}</span>
    </div>
  );
}

export default function DetalleSolicitudModal({ solicitud, catalogos, onClose }) {
  const [historial, setHistorial] = useState([]);
  const [loadingHistorial, setLoadingHistorial] = useState(true);
  const [errorHistorial, setErrorHistorial] = useState('');

  const areas = catalogos?.areas || [];
  const tiposSolicitud = catalogos?.tiposSolicitud || [];

  useEffect(() => {
    if (!solicitud) return;
    setLoadingHistorial(true);
    setErrorHistorial('');
    getHistorial(solicitud.id)
      .then(setHistorial)
      .catch((err) => setErrorHistorial(err.message))
      .finally(() => setLoadingHistorial(false));
  }, [solicitud]);

  if (!solicitud) return null;

  const area = areas.find((a) => a.id === solicitud.areaSolicitanteId);
  const areaAsignada = areas.find((a) => a.id === solicitud.areaAsignadaId);
  const tipo = tiposSolicitud.find((t) => t.id === solicitud.tipoSolicitudId);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box modal-box-detalle" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="modal-header">
          <div>
            <h3 className="modal-title">Detalle de Solicitud</h3>
            <p className="modal-subtitle">
              <span className="ticket-num">{solicitud.numeroTicket}</span>
              {' — '}
              {solicitud.titulo}
            </p>
          </div>
          <button className="modal-close" onClick={onClose} aria-label="Cerrar">
            ✕
          </button>
        </div>

        <div className="modal-body detalle-body">
          {/* Status + Urgency row */}
          <div className="detalle-badges-row">
            <span className={'badge ' + estadoClass(solicitud.estado)}>
              {solicitud.estado}
            </span>
            <span className={'urgencia-badge ' + urgenciaClass(solicitud.urgencia)}>
              {solicitud.urgencia}
            </span>
            {tipo && (
              <span className="badge-tipo">{tipo.nombre}</span>
            )}
          </div>

          {/* Two-column info grid */}
          <div className="detalle-grid">
            <div className="detalle-section">
              <h4 className="detalle-section-title">Información del solicitante</h4>
              <InfoRow label="Solicitante" value={solicitud.solicitante} />
              <InfoRow label="Email" value={solicitud.emailSolicitante} />
              <InfoRow label="Área solicitante" value={area ? area.nombre : solicitud.areaSolicitanteId} />
            </div>

            <div className="detalle-section">
              <h4 className="detalle-section-title">Asignación</h4>
              <InfoRow label="Área asignada" value={areaAsignada ? areaAsignada.nombre : '—'} />
              <InfoRow label="Asignado a" value={solicitud.asignadoA} />
              <InfoRow label="Tipo de solicitud" value={tipo ? tipo.nombre : solicitud.tipoSolicitudId} />
            </div>

            <div className="detalle-section">
              <h4 className="detalle-section-title">Fechas</h4>
              <InfoRow label="Creación" value={formatDateTime(solicitud.fechaCreacion)} />
              <InfoRow label="Vencimiento SLA" value={formatDateTime(solicitud.fechaVencimiento)} />
              <InfoRow label="Resolución" value={formatDateTime(solicitud.fechaResolucion)} />
            </div>

            <div className="detalle-section">
              <h4 className="detalle-section-title">Calificación</h4>
              <InfoRow
                label="Calificación"
                value={
                  solicitud.calificacion != null
                    ? `${'★'.repeat(solicitud.calificacion)}${'☆'.repeat(5 - solicitud.calificacion)} (${solicitud.calificacion}/5)`
                    : null
                }
              />
              <InfoRow label="Comentario" value={solicitud.comentarioCalificacion} />
            </div>
          </div>

          {/* Description */}
          <div className="detalle-section detalle-full">
            <h4 className="detalle-section-title">Descripción</h4>
            <p className="detalle-descripcion">{solicitud.descripcion}</p>
          </div>

          {/* Solution */}
          {solicitud.solucion && (
            <div className="detalle-section detalle-full">
              <h4 className="detalle-section-title">Solución</h4>
              <p className="detalle-descripcion">{solicitud.solucion}</p>
            </div>
          )}

          {/* Historial de cambios */}
          <div className="detalle-section detalle-full detalle-historial">
            <h4 className="detalle-section-title">Historial de cambios</h4>

            {loadingHistorial && <p className="modal-loading">Cargando historial...</p>}
            {errorHistorial && <p className="modal-error">{errorHistorial}</p>}
            {!loadingHistorial && !errorHistorial && historial.length === 0 && (
              <p className="modal-empty">No hay registros de historial.</p>
            )}
            {!loadingHistorial && !errorHistorial && historial.length > 0 && (
              <div className="historial-timeline">
                {historial.map((h) => (
                  <div key={h.id} className="historial-item">
                    <div className="historial-dot" />
                    <div className="historial-content">
                      <div className="historial-meta">
                        <span className="historial-fecha">{formatDateTime(h.fechaCambio)}</span>
                        <span className="historial-usuario">{h.usuario}</span>
                      </div>
                      <div className="historial-transicion">
                        {h.estadoAnterior ? (
                          <span className={'badge ' + estadoClass(h.estadoAnterior)}>
                            {h.estadoAnterior}
                          </span>
                        ) : (
                          <span className="text-muted">Creación</span>
                        )}
                        <span className="historial-arrow">→</span>
                        <span className={'badge ' + estadoClass(h.estadoNuevo)}>
                          {h.estadoNuevo}
                        </span>
                      </div>
                      {h.comentario && (
                        <p className="historial-comentario">{h.comentario}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
