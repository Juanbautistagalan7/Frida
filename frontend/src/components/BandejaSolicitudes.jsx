import { useState, useMemo } from 'react';
import { updateEstado } from '../services/retoCApi';

const ESTADOS = ['Recibida', 'En revisión', 'Resuelta'];
const PAGE_SIZE = 10;

function urgenciaClass(urgencia) {
  if (urgencia === 'Alta') return 'urgencia-alta';
  if (urgencia === 'Media') return 'urgencia-media';
  return 'urgencia-baja';
}

function urgenciaIcon(urgencia) {
  if (urgencia === 'Alta') return '🔴';
  if (urgencia === 'Media') return '🟡';
  return '🟢';
}

function estadoClass(estado) {
  if (estado === 'Resuelta') return 'badge-resuelta';
  if (estado === 'En revisión') return 'badge-revision';
  return 'badge-recibida';
}

function estadoIcon(estado) {
  if (estado === 'Resuelta') return '✅';
  if (estado === 'En revisión') return '🔍';
  return '📥';
}

function formatDate(iso) {
  if (!iso) return '-';
  return new Date(iso).toLocaleDateString('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export default function BandejaSolicitudes({
  solicitudes,
  catalogos,
  onRefresh,
  onVerHistorial,
  onVerDetalle,
}) {
  const [changingId, setChangingId] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [filtroTipo, setFiltroTipo] = useState('');
  const [filtroUrgencia, setFiltroUrgencia] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('');
  const [ordenDir, setOrdenDir] = useState('desc'); // 'asc' | 'desc'
  const [pagina, setPagina] = useState(1);

  const areas = catalogos?.areas || [];
  const tiposSolicitud = catalogos?.tiposSolicitud || [];

  function getNombreArea(id) {
    const a = areas.find((x) => x.id === id);
    return a ? a.nombre : String(id);
  }

  function getNombreTipo(id) {
    const t = tiposSolicitud.find((x) => x.id === id);
    return t ? t.nombre : String(id);
  }

  const solicitudesFiltradas = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    const filtered = solicitudes.filter((s) => {
      const pasaBusqueda =
        q === '' ||
        (s.numeroTicket && s.numeroTicket.toLowerCase().includes(q)) ||
        (s.titulo && s.titulo.toLowerCase().includes(q)) ||
        (s.solicitante && s.solicitante.toLowerCase().includes(q));
      const pasaTipo =
        filtroTipo === '' || s.tipoSolicitudId === Number(filtroTipo);
      const pasaUrgencia =
        filtroUrgencia === '' || s.urgencia === filtroUrgencia;
      const pasaEstado =
        filtroEstado === '' || s.estado === filtroEstado;
      return pasaBusqueda && pasaTipo && pasaUrgencia && pasaEstado;
    });
    return filtered.sort((a, b) => {
      const da = new Date(a.fechaCreacion);
      const db = new Date(b.fechaCreacion);
      return ordenDir === 'desc' ? db - da : da - db;
    });
  }, [solicitudes, busqueda, filtroTipo, filtroUrgencia, filtroEstado, ordenDir]);

  const totalPaginas = Math.max(1, Math.ceil(solicitudesFiltradas.length / PAGE_SIZE));
  const paginaActual = Math.min(pagina, totalPaginas);
  const solicitudesPagina = solicitudesFiltradas.slice(
    (paginaActual - 1) * PAGE_SIZE,
    paginaActual * PAGE_SIZE
  );

  const hayFiltros =
    busqueda !== '' ||
    filtroTipo !== '' ||
    filtroUrgencia !== '' ||
    filtroEstado !== '';

  async function handleEstadoChange(solicitudId, nuevoEstado) {
    setErrorMsg('');
    setChangingId(solicitudId);
    try {
      await updateEstado(solicitudId, nuevoEstado);
      onRefresh();
    } catch (err) {
      setErrorMsg('Error al cambiar estado: ' + err.message);
    } finally {
      setChangingId(null);
    }
  }

  function limpiarFiltros() {
    setBusqueda('');
    setFiltroTipo('');
    setFiltroUrgencia('');
    setFiltroEstado('');
    setPagina(1);
  }

  function handleFilterChange(setter) {
    return (e) => {
      setter(e.target.value);
      setPagina(1);
    };
  }

  return (
    <div className="bandeja-container">
      {/* Header */}
      <div className="bandeja-header-row">
        <div>
          <h2 className="section-title" style={{ marginBottom: 4 }}>
            📥 Bandeja de Solicitudes
          </h2>
          <p className="bandeja-header-sub">
            {solicitudes.length} solicitud{solicitudes.length !== 1 ? 'es' : ''} en total
          </p>
        </div>
        <button
          className="btn-refresh-bandeja"
          onClick={onRefresh}
          title="Actualizar bandeja"
        >
          🔄 Actualizar
        </button>
      </div>

      {/* Search bar */}
      <div className="bandeja-search-bar">
        <span className="search-icon">🔍</span>
        <input
          type="text"
          className="search-input"
          placeholder="Buscar por ticket, título o solicitante…"
          value={busqueda}
          onChange={handleFilterChange(setBusqueda)}
        />
        {busqueda && (
          <button className="search-clear" onClick={() => { setBusqueda(''); setPagina(1); }}>
            ✕
          </button>
        )}
      </div>

      {/* Filter bar */}
      <div className="bandeja-filters">
        <div className="filter-field">
          <label htmlFor="filtro-estado">
            <span className="filter-label-icon">🏷️</span> Estado
          </label>
          <select
            id="filtro-estado"
            value={filtroEstado}
            onChange={handleFilterChange(setFiltroEstado)}
          >
            <option value="">Todos los estados</option>
            {ESTADOS.map((e) => (
              <option key={e} value={e}>{e}</option>
            ))}
          </select>
        </div>

        <div className="filter-field">
          <label htmlFor="filtro-urgencia">
            <span className="filter-label-icon">⚡</span> Urgencia
          </label>
          <select
            id="filtro-urgencia"
            value={filtroUrgencia}
            onChange={handleFilterChange(setFiltroUrgencia)}
          >
            <option value="">Todas las urgencias</option>
            <option value="Alta">🔴 Alta</option>
            <option value="Media">🟡 Media</option>
            <option value="Baja">🟢 Baja</option>
          </select>
        </div>

        <div className="filter-field">
          <label htmlFor="filtro-tipo">
            <span className="filter-label-icon">📂</span> Tipo
          </label>
          <select
            id="filtro-tipo"
            value={filtroTipo}
            onChange={handleFilterChange(setFiltroTipo)}
          >
            <option value="">Todos los tipos</option>
            {tiposSolicitud.map((t) => (
              <option key={t.id} value={t.id}>
                {t.nombre}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-field">
          <label htmlFor="filtro-orden">
            <span className="filter-label-icon">📅</span> Orden fecha
          </label>
          <select
            id="filtro-orden"
            value={ordenDir}
            onChange={(e) => { setOrdenDir(e.target.value); setPagina(1); }}
          >
            <option value="desc">Más recientes primero</option>
            <option value="asc">Más antiguas primero</option>
          </select>
        </div>

        {hayFiltros && (
          <button className="btn-limpiar-filtros" onClick={limpiarFiltros}>
            ✕ Limpiar filtros
          </button>
        )}
      </div>

      {/* Results summary bar */}
      <div className="bandeja-results-bar">
        <span className="results-count">
          {hayFiltros ? (
            <>
              <strong>{solicitudesFiltradas.length}</strong> resultado{solicitudesFiltradas.length !== 1 ? 's' : ''} de{' '}
              <strong>{solicitudes.length}</strong> solicitudes
            </>
          ) : (
            <>
              Mostrando <strong>{solicitudesPagina.length}</strong> de{' '}
              <strong>{solicitudes.length}</strong> solicitudes
            </>
          )}
        </span>

        {/* Estado summary pills */}
        <div className="estado-pills">
          {['Recibida', 'En revisión', 'Resuelta'].map((e) => {
            const count = solicitudes.filter((s) => s.estado === e).length;
            return (
              <button
                key={e}
                className={`estado-pill ${estadoClass(e)} ${filtroEstado === e ? 'active' : ''}`}
                onClick={() => {
                  setFiltroEstado(filtroEstado === e ? '' : e);
                  setPagina(1);
                }}
                title={`Filtrar por ${e}`}
              >
                {estadoIcon(e)} {e}
                <span className="estado-pill-count">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {errorMsg && <div className="alert alert-error" style={{ marginBottom: 12 }}>{errorMsg}</div>}

      {/* Table or empty state */}
      {solicitudes.length === 0 ? (
        <div className="bandeja-empty-state">
          <span className="empty-state-icon">📭</span>
          <p className="empty-state-title">No hay solicitudes registradas</p>
          <p className="empty-state-sub">Las solicitudes aparecerán aquí una vez creadas.</p>
        </div>
      ) : solicitudesFiltradas.length === 0 ? (
        <div className="bandeja-empty-state">
          <span className="empty-state-icon">🔍</span>
          <p className="empty-state-title">Sin resultados</p>
          <p className="empty-state-sub">No se encontraron solicitudes con los filtros aplicados.</p>
          <button className="btn-limpiar-filtros" onClick={limpiarFiltros} style={{ marginTop: 12 }}>
            ✕ Limpiar filtros
          </button>
        </div>
      ) : (
        <>
          <div className="table-wrapper">
            <table className="bandeja-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Ticket</th>
                  <th>Tipo</th>
                  <th>Título</th>
                  <th>Solicitante</th>
                  <th>Área</th>
                  <th>Urgencia</th>
                  <th>Estado</th>
                  <th>Fecha</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {solicitudesPagina.map((s, idx) => (
                  <tr
                    key={s.id}
                    className={`bandeja-row ${changingId === s.id ? 'row-updating' : ''} ${idx % 2 === 0 ? 'row-even' : 'row-odd'}`}
                  >
                    <td className="row-num">{(paginaActual - 1) * PAGE_SIZE + idx + 1}</td>
                    <td className="nowrap ticket-num">{s.numeroTicket}</td>
                    <td className="tipo-cell">
                      <span className="tipo-badge">{getNombreTipo(s.tipoSolicitudId)}</span>
                    </td>
                    <td className="titulo-cell" title={s.titulo}>
                      {s.titulo}
                    </td>
                    <td className="solicitante-cell">
                      <span className="solicitante-avatar">{s.solicitante?.[0]?.toUpperCase() || '?'}</span>
                      <span>{s.solicitante}</span>
                    </td>
                    <td className="area-cell">{getNombreArea(s.areaSolicitanteId)}</td>
                    <td>
                      <span className={`urgencia-badge ${urgenciaClass(s.urgencia)}`}>
                        {urgenciaIcon(s.urgencia)} {s.urgencia}
                      </span>
                    </td>
                    <td>
                      <div className="estado-select-wrapper">
                        <span className="estado-select-icon">{estadoIcon(s.estado)}</span>
                        <select
                          className={`estado-select ${estadoClass(s.estado)}`}
                          value={s.estado}
                          disabled={changingId === s.id}
                          onChange={(e) => handleEstadoChange(s.id, e.target.value)}
                        >
                          {ESTADOS.map((est) => (
                            <option key={est} value={est}>{est}</option>
                          ))}
                        </select>
                      </div>
                    </td>
                    <td className="nowrap date-cell">{formatDate(s.fechaCreacion)}</td>
                    <td className="acciones-cell">
                      <button
                        className="btn-accion btn-detalle"
                        onClick={() => onVerDetalle && onVerDetalle(s)}
                        title="Ver detalle completo"
                      >
                        <span>📄</span>
                        <span className="btn-label">Detalle</span>
                      </button>
                      <button
                        className="btn-accion btn-historial"
                        onClick={() => onVerHistorial(s)}
                        title="Ver historial de cambios"
                      >
                        <span>📋</span>
                        <span className="btn-label">Historial</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPaginas > 1 && (
            <div className="pagination-bar">
              <div className="pagination-info">
                Página <strong>{paginaActual}</strong> de <strong>{totalPaginas}</strong>
                {' · '}
                <strong>{solicitudesFiltradas.length}</strong> resultados
              </div>
              <div className="pagination-controls">
                <button
                  className="page-btn"
                  onClick={() => setPagina(1)}
                  disabled={paginaActual === 1}
                  title="Primera página"
                >
                  «
                </button>
                <button
                  className="page-btn"
                  onClick={() => setPagina((p) => Math.max(1, p - 1))}
                  disabled={paginaActual === 1}
                  title="Página anterior"
                >
                  ‹
                </button>

                {Array.from({ length: totalPaginas }, (_, i) => i + 1)
                  .filter((p) => p === 1 || p === totalPaginas || Math.abs(p - paginaActual) <= 2)
                  .reduce((acc, p, idx, arr) => {
                    if (idx > 0 && p - arr[idx - 1] > 1) {
                      acc.push('…');
                    }
                    acc.push(p);
                    return acc;
                  }, [])
                  .map((p, idx) =>
                    p === '…' ? (
                      <span key={`ellipsis-${idx}`} className="page-ellipsis">…</span>
                    ) : (
                      <button
                        key={p}
                        className={`page-btn ${p === paginaActual ? 'page-btn-active' : ''}`}
                        onClick={() => setPagina(p)}
                      >
                        {p}
                      </button>
                    )
                  )}

                <button
                  className="page-btn"
                  onClick={() => setPagina((p) => Math.min(totalPaginas, p + 1))}
                  disabled={paginaActual === totalPaginas}
                  title="Página siguiente"
                >
                  ›
                </button>
                <button
                  className="page-btn"
                  onClick={() => setPagina(totalPaginas)}
                  disabled={paginaActual === totalPaginas}
                  title="Última página"
                >
                  »
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
