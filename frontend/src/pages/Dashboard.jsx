import { useCallback, useEffect, useState } from 'react';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import KpiPanel from '../components/KpiPanel';
import { getCatalogos, getSolicitudes } from '../services/retoCApi';

const PIE_COLORS_ESTADO = ['#f59e0b', '#3b82f6', '#22c55e'];
const PIE_COLORS_URGENCIA = ['#ef4444', '#f59e0b', '#22c55e'];

const RADIAN = Math.PI / 180;
const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
  if (percent < 0.05) return null;
  const radius = innerRadius + (outerRadius - innerRadius) * 0.6;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);
  return (
    <text x={x} y={y} fill="#fff" textAnchor="middle" dominantBaseline="central"
      fontSize={13} fontWeight={700}>
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
};

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div className="pie-tooltip">
        <span className="pie-tooltip-label">{payload[0].name}</span>
        <span className="pie-tooltip-value">{payload[0].value} solicitudes</span>
      </div>
    );
  }
  return null;
};

export default function Dashboard() {
  const [catalogos, setCatalogos] = useState({ areas: [], tiposSolicitud: [] });
  const [solicitudes, setSolicitudes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeChart, setActiveChart] = useState('estado'); // 'estado' | 'urgencia'

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [cats, sols] = await Promise.all([getCatalogos(), getSolicitudes()]);
      setCatalogos(cats);
      setSolicitudes(sols);
    } catch (err) {
      setError('Error al cargar datos: ' + err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const total = solicitudes.length;
  const resueltas = solicitudes.filter((s) => s.estado === 'Resuelta').length;
  const enRevision = solicitudes.filter((s) => s.estado === 'En revisión').length;
  const recibidas = solicitudes.filter((s) => s.estado === 'Recibida').length;
  const tasaResolucion = total > 0 ? Math.round((resueltas / total) * 100) : 0;
  const altaSinAtender = solicitudes.filter(
    (s) => s.urgencia === 'Alta' && s.estado === 'Recibida'
  ).length;

  const pieDataEstado = [
    { name: 'Recibidas', value: recibidas },
    { name: 'En revisión', value: enRevision },
    { name: 'Resueltas', value: resueltas },
  ].filter((d) => d.value > 0);

  const porUrgencia = { Alta: 0, Media: 0, Baja: 0 };
  solicitudes.forEach((s) => {
    if (porUrgencia[s.urgencia] !== undefined) porUrgencia[s.urgencia]++;
  });
  const pieDataUrgencia = [
    { name: 'Alta', value: porUrgencia.Alta },
    { name: 'Media', value: porUrgencia.Media },
    { name: 'Baja', value: porUrgencia.Baja },
  ].filter((d) => d.value > 0);

  const pieData = activeChart === 'estado' ? pieDataEstado : pieDataUrgencia;
  const pieColors = activeChart === 'estado' ? PIE_COLORS_ESTADO : PIE_COLORS_URGENCIA;

  const recientes = [...solicitudes]
    .sort((a, b) => new Date(b.fechaCreacion) - new Date(a.fechaCreacion))
    .slice(0, 5);

  const urgencyClass = (u) => {
    if (u === 'Alta') return 'urgencia-alta';
    if (u === 'Media') return 'urgencia-media';
    return 'urgencia-baja';
  };

  const estadoBadgeClass = (e) => {
    if (e === 'Recibida') return 'badge badge-recibida';
    if (e === 'En revisión') return 'badge badge-revision';
    return 'badge badge-resuelta';
  };

  const formatDate = (iso) => {
    if (!iso) return '—';
    return new Date(iso).toLocaleDateString('es-AR', {
      day: '2-digit', month: '2-digit', year: 'numeric',
    });
  };

  return (
    <div className="retoc-page">
      <header className="retoc-header">
        <div className="retoc-header-inner">
          <div className="retoc-header-text">
            <h1 className="retoc-title">
              <span className="header-icon">📊</span> Dashboard
            </h1>
            <p className="retoc-subtitle">Métricas y resumen — Área de Soporte Interno</p>
          </div>
          <button className="btn-refresh" onClick={fetchData} title="Actualizar datos">
            🔄 Actualizar
          </button>
        </div>
      </header>

      <main className="retoc-main">
        {error && <div className="alert alert-error alert-global">{error}</div>}

        {loading ? (
          <div className="loading-screen">
            <span className="loader-spinner" />
            Cargando datos del dashboard…
          </div>
        ) : (
          <>
            {/* Breadcrumb */}
            <nav className="breadcrumb">
              <span className="breadcrumb-item">🏠 Inicio</span>
              <span className="breadcrumb-sep">›</span>
              <span className="breadcrumb-item breadcrumb-active">Dashboard</span>
            </nav>

            {/* Summary KPI cards */}
            <div className="dashboard-summary-row">
              <div className="dashboard-summary-card card-indigo">
                <div className="summary-card-icon">📋</div>
                <div className="summary-card-body">
                  <span className="dashboard-summary-value">{total}</span>
                  <span className="dashboard-summary-label">Total solicitudes</span>
                </div>
              </div>
              <div className="dashboard-summary-card card-green">
                <div className="summary-card-icon">✅</div>
                <div className="summary-card-body">
                  <span className="dashboard-summary-value">{tasaResolucion}%</span>
                  <span className="dashboard-summary-label">Tasa de resolución</span>
                </div>
                <div className="summary-card-progress">
                  <div className="progress-bar" style={{ width: `${tasaResolucion}%` }} />
                </div>
              </div>
              <div className={`dashboard-summary-card ${altaSinAtender > 0 ? 'card-red' : 'card-green'}`}>
                <div className="summary-card-icon">{altaSinAtender > 0 ? '🚨' : '🟢'}</div>
                <div className="summary-card-body">
                  <span className="dashboard-summary-value">{altaSinAtender}</span>
                  <span className="dashboard-summary-label">Alta urgencia sin atender</span>
                </div>
              </div>
              <div className="dashboard-summary-card card-blue">
                <div className="summary-card-icon">🔍</div>
                <div className="summary-card-body">
                  <span className="dashboard-summary-value">{enRevision}</span>
                  <span className="dashboard-summary-label">En revisión ahora</span>
                </div>
              </div>
            </div>

            {/* Charts + KPI row */}
            <div className="dashboard-charts-row">
              {/* Pie chart */}
              <div className="chart-card">
                <div className="chart-card-header">
                  <h2 className="section-title" style={{ margin: 0 }}>📈 Distribución de solicitudes</h2>
                  <div className="chart-tabs">
                    <button
                      className={`chart-tab ${activeChart === 'estado' ? 'active' : ''}`}
                      onClick={() => setActiveChart('estado')}
                    >
                      Por estado
                    </button>
                    <button
                      className={`chart-tab ${activeChart === 'urgencia' ? 'active' : ''}`}
                      onClick={() => setActiveChart('urgencia')}
                    >
                      Por urgencia
                    </button>
                  </div>
                </div>

                {pieData.length === 0 ? (
                  <div className="bandeja-empty">Sin datos para mostrar</div>
                ) : (
                  <ResponsiveContainer width="100%" height={280}>
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        outerRadius={105}
                        innerRadius={45}
                        dataKey="value"
                        labelLine={false}
                        label={renderCustomLabel}
                        stroke="none"
                      >
                        {pieData.map((entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={pieColors[index % pieColors.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip content={<CustomTooltip />} />
                      <Legend
                        iconType="circle"
                        iconSize={10}
                        formatter={(value) => (
                          <span style={{ fontSize: 13, color: '#374151', fontWeight: 500 }}>
                            {value}
                          </span>
                        )}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                )}

                {/* Quick stats below chart */}
                <div className="chart-stats-row">
                  {pieData.map((d, i) => (
                    <div key={d.name} className="chart-stat-pill" style={{ borderColor: pieColors[i] }}>
                      <span className="chart-stat-dot" style={{ background: pieColors[i] }} />
                      <span className="chart-stat-name">{d.name}</span>
                      <span className="chart-stat-val" style={{ color: pieColors[i] }}>{d.value}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quick access panel */}
              <div className="quick-access-card">
                <h2 className="section-title" style={{ margin: '0 0 16px' }}>⚡ Acceso rápido</h2>
                <div className="quick-access-list">
                  <a href="/solicitudes" className="quick-access-item">
                    <span className="qa-icon">📥</span>
                    <div className="qa-body">
                      <span className="qa-title">Bandeja de solicitudes</span>
                      <span className="qa-desc">Ver y gestionar todas las solicitudes</span>
                    </div>
                    <span className="qa-arrow">›</span>
                  </a>
                  <div className="quick-access-item qa-stat">
                    <span className="qa-icon">🚨</span>
                    <div className="qa-body">
                      <span className="qa-title">Urgentes sin atender</span>
                      <span className="qa-desc">Requieren acción inmediata</span>
                    </div>
                    <span className="qa-badge" style={{ background: altaSinAtender > 0 ? '#fee2e2' : '#dcfce7', color: altaSinAtender > 0 ? '#b91c1c' : '#166534' }}>
                      {altaSinAtender}
                    </span>
                  </div>
                  <div className="quick-access-item qa-stat">
                    <span className="qa-icon">📊</span>
                    <div className="qa-body">
                      <span className="qa-title">Tasa de resolución</span>
                      <span className="qa-desc">{resueltas} de {total} resueltas</span>
                    </div>
                    <span className="qa-badge" style={{ background: '#dcfce7', color: '#166534' }}>
                      {tasaResolucion}%
                    </span>
                  </div>
                  <div className="quick-access-item qa-stat">
                    <span className="qa-icon">🔍</span>
                    <div className="qa-body">
                      <span className="qa-title">En proceso</span>
                      <span className="qa-desc">Solicitudes en revisión activa</span>
                    </div>
                    <span className="qa-badge" style={{ background: '#dbeafe', color: '#1e40af' }}>
                      {enRevision}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Full KPI panel */}
            <section>
              <h2 className="section-title">📌 KPIs detallados</h2>
              <KpiPanel solicitudes={solicitudes} catalogos={catalogos} />
            </section>

            {/* Recent activity */}
            <section className="dashboard-recent">
              <div className="section-header-row">
                <h2 className="section-title" style={{ margin: 0 }}>🕐 Actividad reciente</h2>
                <a href="/solicitudes" className="ver-todo-link">Ver todo →</a>
              </div>
              {recientes.length === 0 ? (
                <div className="bandeja-empty">No hay solicitudes registradas.</div>
              ) : (
                <div className="table-wrapper">
                  <table className="bandeja-table">
                    <thead>
                      <tr>
                        <th>Ticket</th>
                        <th>Título</th>
                        <th>Estado</th>
                        <th>Urgencia</th>
                        <th>Solicitante</th>
                        <th>Fecha</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recientes.map((s) => (
                        <tr key={s.id}>
                          <td className="nowrap">
                            <span className="ticket-num">{s.numeroTicket || s.id}</span>
                          </td>
                          <td className="titulo-cell">{s.titulo}</td>
                          <td>
                            <span className={estadoBadgeClass(s.estado)}>{s.estado}</span>
                          </td>
                          <td>
                            <span className={`urgencia-badge ${urgencyClass(s.urgencia)}`}>
                              {s.urgencia}
                            </span>
                          </td>
                          <td>{s.solicitante}</td>
                          <td className="nowrap">{formatDate(s.fechaCreacion)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}
