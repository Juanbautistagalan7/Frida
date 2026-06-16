import { useEffect, useState } from 'react';
import { getHistorial } from '../services/retoCApi';

function estadoClass(estado) {
  if (estado === 'Resuelta') return 'badge-resuelta';
  if (estado === 'En revisión') return 'badge-revision';
  return 'badge-recibida';
}

function formatDate(iso) {
  if (!iso) return '-';
  return new Date(iso).toLocaleString('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function HistorialModal({ solicitud, onClose }) {
  const [historial, setHistorial] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!solicitud) return;
    setLoading(true);
    setError('');
    getHistorial(solicitud.id)
      .then(setHistorial)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [solicitud]);

  if (!solicitud) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h3 className="modal-title">Historial de cambios</h3>
            <p className="modal-subtitle">
              {solicitud.numeroTicket} — {solicitud.titulo}
            </p>
          </div>
          <button className="modal-close" onClick={onClose} aria-label="Cerrar">
            X
          </button>
        </div>

        <div className="modal-body">
          {loading && <p className="modal-loading">Cargando historial...</p>}
          {error && <p className="modal-error">{error}</p>}
          {!loading && !error && historial.length === 0 && (
            <p className="modal-empty">No hay registros de historial.</p>
          )}
          {!loading && !error && historial.length > 0 && (
            <table className="historial-table">
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Estado anterior</th>
                  <th>Estado nuevo</th>
                  <th>Usuario</th>
                  <th>Comentario</th>
                </tr>
              </thead>
              <tbody>
                {historial.map((h) => (
                  <tr key={h.id}>
                    <td className="nowrap">{formatDate(h.fechaCambio)}</td>
                    <td>
                      {h.estadoAnterior ? (
                        <span className={'badge ' + estadoClass(h.estadoAnterior)}>
                          {h.estadoAnterior}
                        </span>
                      ) : (
                        <span className="text-muted">Nuevo</span>
                      )}
                    </td>
                    <td>
                      <span className={'badge ' + estadoClass(h.estadoNuevo)}>
                        {h.estadoNuevo}
                      </span>
                    </td>
                    <td>{h.usuario}</td>
                    <td>{h.comentario || <span className="text-muted">—</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
