const express = require('express');
const router = express.Router();
const { readData, writeData } = require('../utils/db');

const ESTADOS_VALIDOS = ['Recibida', 'En revisión', 'Resuelta'];

// GET /api/reto-c/catalogos
router.get('/catalogos', (req, res) => {
  try {
    const data = readData();
    res.json({ areas: data.areas, tiposSolicitud: data.tiposSolicitud });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/reto-c/solicitudes
router.get('/solicitudes', (req, res) => {
  try {
    const data = readData();
    const sorted = [...data.solicitudes].sort(
      (a, b) => new Date(b.fechaCreacion) - new Date(a.fechaCreacion)
    );
    res.json(sorted);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/reto-c/solicitudes
router.post('/solicitudes', (req, res) => {
  try {
    const {
      titulo,
      tipoSolicitudId,
      urgencia,
      descripcion,
      solicitante,
      emailSolicitante,
      areaSolicitanteId,
    } = req.body;

    // Validate required fields
    const missing = [];
    if (!titulo) missing.push('titulo');
    if (!tipoSolicitudId) missing.push('tipoSolicitudId');
    if (!urgencia) missing.push('urgencia');
    if (!descripcion) missing.push('descripcion');
    if (!solicitante) missing.push('solicitante');
    if (!emailSolicitante) missing.push('emailSolicitante');
    if (!areaSolicitanteId) missing.push('areaSolicitanteId');

    if (missing.length > 0) {
      return res.status(400).json({ error: `Campos requeridos faltantes: ${missing.join(', ')}` });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailSolicitante)) {
      return res.status(400).json({ error: 'Email inválido' });
    }

    if (!['Alta', 'Media', 'Baja'].includes(urgencia)) {
      return res.status(400).json({ error: 'Urgencia inválida. Debe ser Alta, Media o Baja' });
    }

    const data = readData();

    // Find tipo solicitud for SLA
    const tipo = data.tiposSolicitud.find((t) => t.id === Number(tipoSolicitudId));
    if (!tipo) {
      return res.status(400).json({ error: 'tipoSolicitudId no válido' });
    }

    const area = data.areas.find((a) => a.id === Number(areaSolicitanteId));
    if (!area) {
      return res.status(400).json({ error: 'areaSolicitanteId no válido' });
    }

    const now = new Date();
    const slaHoras = tipo.slaHoras || 168; // default 7 days
    const fechaVencimiento = new Date(now.getTime() + slaHoras * 60 * 60 * 1000);

    // Generate ticket number: TK-YYYYMM-XXX
    const yyyymm = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}`;
    const seq = String(data._meta.nextTicketSequence).padStart(3, '0');
    const numeroTicket = `TK-${yyyymm}-${seq}`;

    const newId = data._meta.nextSolicitudId;

    const newSolicitud = {
      id: newId,
      numeroTicket,
      tipoSolicitudId: Number(tipoSolicitudId),
      titulo,
      descripcion,
      urgencia,
      estado: 'Recibida',
      solicitante,
      emailSolicitante,
      areaSolicitanteId: Number(areaSolicitanteId),
      areaAsignadaId: null,
      asignadoA: null,
      fechaCreacion: now.toISOString(),
      fechaVencimiento: fechaVencimiento.toISOString(),
      fechaResolucion: null,
      solucion: null,
      calificacion: null,
      comentarioCalificacion: null,
    };

    const newHistorial = {
      id: data._meta.nextHistorialId,
      solicitudId: newId,
      estadoAnterior: null,
      estadoNuevo: 'Recibida',
      usuario: 'Sistema',
      comentario: 'Solicitud creada automáticamente',
      fechaCambio: now.toISOString(),
    };

    data.solicitudes.push(newSolicitud);
    data.historialSolicitudes.push(newHistorial);
    data._meta.nextSolicitudId += 1;
    data._meta.nextHistorialId += 1;
    data._meta.nextTicketSequence += 1;

    writeData(data);

    res.status(201).json(newSolicitud);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/reto-c/solicitudes/:id/estado
router.patch('/solicitudes/:id/estado', (req, res) => {
  try {
    const id = Number(req.params.id);
    const { estadoNuevo, usuario, comentario } = req.body;

    if (!estadoNuevo || !ESTADOS_VALIDOS.includes(estadoNuevo)) {
      return res.status(400).json({
        error: `estadoNuevo inválido. Debe ser uno de: ${ESTADOS_VALIDOS.join(', ')}`,
      });
    }

    const data = readData();
    const idx = data.solicitudes.findIndex((s) => s.id === id);
    if (idx === -1) {
      return res.status(404).json({ error: 'Solicitud no encontrada' });
    }

    const solicitud = data.solicitudes[idx];
    const estadoAnterior = solicitud.estado;

    const now = new Date();
    solicitud.estado = estadoNuevo;

    if (estadoNuevo === 'Resuelta') {
      solicitud.fechaResolucion = now.toISOString();
    } else {
      // If reverting from Resuelta, clear resolution date
      solicitud.fechaResolucion = null;
    }

    const newHistorial = {
      id: data._meta.nextHistorialId,
      solicitudId: id,
      estadoAnterior,
      estadoNuevo,
      usuario: usuario || 'Operador',
      comentario: comentario || '',
      fechaCambio: now.toISOString(),
    };

    data.solicitudes[idx] = solicitud;
    data.historialSolicitudes.push(newHistorial);
    data._meta.nextHistorialId += 1;

    writeData(data);

    res.json(solicitud);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/reto-c/solicitudes/:id/historial
router.get('/solicitudes/:id/historial', (req, res) => {
  try {
    const id = Number(req.params.id);
    const data = readData();

    const solicitud = data.solicitudes.find((s) => s.id === id);
    if (!solicitud) {
      return res.status(404).json({ error: 'Solicitud no encontrada' });
    }

    const historial = data.historialSolicitudes
      .filter((h) => h.solicitudId === id)
      .sort((a, b) => new Date(a.fechaCambio) - new Date(b.fechaCambio));

    res.json(historial);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
