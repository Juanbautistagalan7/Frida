import { useCallback, useEffect, useState } from 'react';
import KpiPanel from '../components/KpiPanel';
import NuevaSolicitudForm from '../components/NuevaSolicitudForm';
import BandejaSolicitudes from '../components/BandejaSolicitudes';
import HistorialModal from '../components/HistorialModal';
import DetalleSolicitudModal from '../components/DetalleSolicitudModal';
import { getCatalogos, getSolicitudes } from '../services/retoCApi';

export default function RetoC() {
  const [catalogos, setCatalogos] = useState({ areas: [], tiposSolicitud: [] });
  const [solicitudes, setSolicitudes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [globalError, setGlobalError] = useState('');
  const [solicitudHistorial, setSolicitudHistorial] = useState(null);
  const [solicitudDetalle, setSolicitudDetalle] = useState(null);

  const fetchSolicitudes = useCallback(async () => {
    try {
      const data = await getSolicitudes();
      setSolicitudes(data);
    } catch (err) {
      setGlobalError('Error al cargar solicitudes: ' + err.message);
    }
  }, []);

  useEffect(() => {
    async function init() {
      setLoading(true);
      setGlobalError('');
      try {
        const [cats, sols] = await Promise.all([getCatalogos(), getSolicitudes()]);
        setCatalogos(cats);
        setSolicitudes(sols);
      } catch (err) {
        setGlobalError('Error al inicializar la aplicación: ' + err.message);
      } finally {
        setLoading(false);
      }
    }
    init();
  }, []);

  return (
    <div className="retoc-page">
      <header className="retoc-header">
        <div className="retoc-header-inner">
          <h1 className="retoc-title">Gestor de Solicitudes Internas</h1>
          <p className="retoc-subtitle">Área de Soporte Interno — Reto C</p>
        </div>
      </header>

      <main className="retoc-main">
        {globalError && (
          <div className="alert alert-error alert-global">{globalError}</div>
        )}

        {loading ? (
          <div className="loading-screen">Cargando datos...</div>
        ) : (
          <>
            <KpiPanel solicitudes={solicitudes} catalogos={catalogos} />

            <NuevaSolicitudForm
              catalogos={catalogos}
              onCreated={fetchSolicitudes}
            />

            <BandejaSolicitudes
              solicitudes={solicitudes}
              catalogos={catalogos}
              onRefresh={fetchSolicitudes}
              onVerHistorial={(s) => setSolicitudHistorial(s)}
              onVerDetalle={(s) => setSolicitudDetalle(s)}
            />
          </>
        )}
      </main>

      {solicitudHistorial && (
        <HistorialModal
          solicitud={solicitudHistorial}
          onClose={() => setSolicitudHistorial(null)}
        />
      )}

      {solicitudDetalle && (
        <DetalleSolicitudModal
          solicitud={solicitudDetalle}
          catalogos={catalogos}
          onClose={() => setSolicitudDetalle(null)}
        />
      )}
    </div>
  );
}
