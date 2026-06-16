/**
 * Backend API Tests — Reto C
 * Uses supertest + Jest. Mocks utils/db to avoid touching the real JSON file.
 */

const express = require('express');
const request = require('supertest');

// ---------- mock db BEFORE requiring the router ----------
jest.mock('../utils/db');
const { readData, writeData } = require('../utils/db');

// Build a minimal express app with the router under test
const retoCRouter = require('../routes/retoC');
const app = express();
app.use(express.json());
app.use('/api/reto-c', retoCRouter);

// ---------- base fixture ----------
const baseData = () => ({
  areas: [
    { id: 1, nombre: 'Recursos Humanos', descripcion: 'RRHH', emailContacto: 'rrhh@empresa.com' },
    { id: 2, nombre: 'Tecnología', descripcion: 'TI', emailContacto: 'ti@empresa.com' },
  ],
  tiposSolicitud: [
    {
      id: 1,
      codigo: 'RH-VAC',
      nombre: 'Solicitud de vacaciones',
      descripcion: 'Vacaciones',
      slaHoras: 24,
      requiereAprobacion: true,
    },
    {
      id: 5,
      codigo: 'TI-SOP',
      nombre: 'Soporte técnico',
      descripcion: 'Incidente técnico',
      slaHoras: 4,
      requiereAprobacion: false,
    },
  ],
  solicitudes: [
    {
      id: 1,
      numeroTicket: 'TK-TEST-001',
      tipoSolicitudId: 5,
      titulo: 'Problema con VPN',
      descripcion: 'No puedo conectarme',
      urgencia: 'Alta',
      estado: 'Recibida',
      solicitante: 'Carlos López',
      emailSolicitante: 'carlos@empresa.com',
      areaSolicitanteId: 2,
      areaAsignadaId: null,
      asignadoA: null,
      fechaCreacion: '2025-01-15T09:00:00.000Z',
      fechaVencimiento: '2025-01-15T13:00:00.000Z',
      fechaResolucion: null,
      solucion: null,
      calificacion: null,
      comentarioCalificacion: null,
    },
    {
      id: 2,
      numeroTicket: 'TK-TEST-002',
      tipoSolicitudId: 1,
      titulo: 'Vacaciones marzo',
      descripcion: 'Dos semanas',
      urgencia: 'Media',
      estado: 'En revisión',
      solicitante: 'Ana García',
      emailSolicitante: 'ana@empresa.com',
      areaSolicitanteId: 1,
      areaAsignadaId: null,
      asignadoA: null,
      fechaCreacion: '2025-02-01T10:00:00.000Z',
      fechaVencimiento: '2025-02-02T10:00:00.000Z',
      fechaResolucion: null,
      solucion: null,
      calificacion: null,
      comentarioCalificacion: null,
    },
  ],
  historialSolicitudes: [
    {
      id: 1,
      solicitudId: 1,
      estadoAnterior: null,
      estadoNuevo: 'Recibida',
      usuario: 'Sistema',
      comentario: 'Solicitud creada automáticamente',
      fechaCambio: '2025-01-15T09:00:00.000Z',
    },
    {
      id: 2,
      solicitudId: 2,
      estadoAnterior: null,
      estadoNuevo: 'Recibida',
      usuario: 'Sistema',
      comentario: 'Solicitud creada automáticamente',
      fechaCambio: '2025-02-01T10:00:00.000Z',
    },
    {
      id: 3,
      solicitudId: 2,
      estadoAnterior: 'Recibida',
      estadoNuevo: 'En revisión',
      usuario: 'Ana Rodríguez',
      comentario: 'Tomada en revisión',
      fechaCambio: '2025-02-01T11:00:00.000Z',
    },
  ],
  _meta: {
    nextSolicitudId: 3,
    nextHistorialId: 4,
    nextTicketSequence: 3,
  },
});

// Reset mocks before every test
beforeEach(() => {
  jest.clearAllMocks();
  readData.mockReturnValue(baseData());
  writeData.mockImplementation(() => {});
});

// =====================================================================
// GET /api/reto-c/catalogos
// =====================================================================
describe('GET /api/reto-c/catalogos', () => {
  test('returns 200 with areas and tiposSolicitud', async () => {
    const res = await request(app).get('/api/reto-c/catalogos');
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('areas');
    expect(res.body).toHaveProperty('tiposSolicitud');
    expect(Array.isArray(res.body.areas)).toBe(true);
    expect(res.body.areas.length).toBe(2);
    expect(Array.isArray(res.body.tiposSolicitud)).toBe(true);
  });

  test('returns areas with required fields', async () => {
    const res = await request(app).get('/api/reto-c/catalogos');
    const area = res.body.areas[0];
    expect(area).toHaveProperty('id');
    expect(area).toHaveProperty('nombre');
  });
});

// =====================================================================
// GET /api/reto-c/solicitudes
// =====================================================================
describe('GET /api/reto-c/solicitudes', () => {
  test('returns 200 with array of solicitudes', async () => {
    const res = await request(app).get('/api/reto-c/solicitudes');
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBe(2);
  });

  test('returns solicitudes sorted by fechaCreacion descending', async () => {
    const res = await request(app).get('/api/reto-c/solicitudes');
    const dates = res.body.map((s) => new Date(s.fechaCreacion).getTime());
    for (let i = 1; i < dates.length; i++) {
      expect(dates[i - 1]).toBeGreaterThanOrEqual(dates[i]);
    }
  });

  test('each solicitud contains required fields', async () => {
    const res = await request(app).get('/api/reto-c/solicitudes');
    const s = res.body[0];
    expect(s).toHaveProperty('id');
    expect(s).toHaveProperty('titulo');
    expect(s).toHaveProperty('estado');
    expect(s).toHaveProperty('urgencia');
    expect(s).toHaveProperty('numeroTicket');
  });
});

// =====================================================================
// POST /api/reto-c/solicitudes
// =====================================================================
describe('POST /api/reto-c/solicitudes', () => {
  const validPayload = {
    titulo: 'Nueva solicitud de prueba',
    tipoSolicitudId: 5,
    urgencia: 'Alta',
    descripcion: 'Descripción de prueba para tests',
    solicitante: 'Test User',
    emailSolicitante: 'test.user@empresa.com',
    areaSolicitanteId: 2,
  };

  test('creates a solicitud and returns 201', async () => {
    const res = await request(app).post('/api/reto-c/solicitudes').send(validPayload);
    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('id');
    expect(res.body.titulo).toBe(validPayload.titulo);
    expect(res.body.urgencia).toBe('Alta');
    expect(res.body.estado).toBe('Recibida');
  });

  test('returns 400 when required fields are missing', async () => {
    const res = await request(app)
      .post('/api/reto-c/solicitudes')
      .send({ titulo: 'Solo titulo' });
    expect(res.statusCode).toBe(400);
    expect(res.body).toHaveProperty('error');
    expect(res.body.error).toMatch(/requeridos/i);
  });

  test('returns 400 for invalid email format', async () => {
    const res = await request(app)
      .post('/api/reto-c/solicitudes')
      .send({ ...validPayload, emailSolicitante: 'not-an-email' });
    expect(res.statusCode).toBe(400);
    expect(res.body.error).toMatch(/email/i);
  });

  test('returns 400 for invalid urgencia value', async () => {
    const res = await request(app)
      .post('/api/reto-c/solicitudes')
      .send({ ...validPayload, urgencia: 'Critica' });
    expect(res.statusCode).toBe(400);
    expect(res.body.error).toMatch(/urgencia/i);
  });

  test('returns 400 for invalid tipoSolicitudId', async () => {
    const res = await request(app)
      .post('/api/reto-c/solicitudes')
      .send({ ...validPayload, tipoSolicitudId: 999 });
    expect(res.statusCode).toBe(400);
    expect(res.body.error).toMatch(/tipo/i);
  });

  test('returns 400 for invalid areaSolicitanteId', async () => {
    const res = await request(app)
      .post('/api/reto-c/solicitudes')
      .send({ ...validPayload, areaSolicitanteId: 999 });
    expect(res.statusCode).toBe(400);
    expect(res.body.error).toMatch(/area/i);
  });

  test('calls writeData to persist the new solicitud', async () => {
    await request(app).post('/api/reto-c/solicitudes').send(validPayload);
    expect(writeData).toHaveBeenCalledTimes(1);
  });

  test('new solicitud has a generated numeroTicket', async () => {
    const res = await request(app).post('/api/reto-c/solicitudes').send(validPayload);
    expect(res.body.numeroTicket).toMatch(/^TK-/);
  });
});

// =====================================================================
// PATCH /api/reto-c/solicitudes/:id/estado
// =====================================================================
describe('PATCH /api/reto-c/solicitudes/:id/estado', () => {
  test('updates estado and returns 200 with updated solicitud', async () => {
    const res = await request(app)
      .patch('/api/reto-c/solicitudes/1/estado')
      .send({ estadoNuevo: 'En revisión', usuario: 'Operador', comentario: 'Tomando el caso' });
    expect(res.statusCode).toBe(200);
    expect(res.body.estado).toBe('En revisión');
  });

  test('sets fechaResolucion when estado is Resuelta', async () => {
    const res = await request(app)
      .patch('/api/reto-c/solicitudes/1/estado')
      .send({ estadoNuevo: 'Resuelta' });
    expect(res.statusCode).toBe(200);
    expect(res.body.fechaResolucion).not.toBeNull();
  });

  test('clears fechaResolucion when reverting from Resuelta', async () => {
    // Set solicitud 2 as Resuelta in mock data
    const data = baseData();
    data.solicitudes[1].estado = 'Resuelta';
    data.solicitudes[1].fechaResolucion = new Date().toISOString();
    readData.mockReturnValue(data);

    const res = await request(app)
      .patch('/api/reto-c/solicitudes/2/estado')
      .send({ estadoNuevo: 'En revisión' });
    expect(res.statusCode).toBe(200);
    expect(res.body.fechaResolucion).toBeNull();
  });

  test('returns 400 for invalid estadoNuevo', async () => {
    const res = await request(app)
      .patch('/api/reto-c/solicitudes/1/estado')
      .send({ estadoNuevo: 'Pendiente' });
    expect(res.statusCode).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  test('returns 400 when estadoNuevo is missing', async () => {
    const res = await request(app)
      .patch('/api/reto-c/solicitudes/1/estado')
      .send({});
    expect(res.statusCode).toBe(400);
  });

  test('returns 404 for non-existent solicitud', async () => {
    const res = await request(app)
      .patch('/api/reto-c/solicitudes/9999/estado')
      .send({ estadoNuevo: 'Resuelta' });
    expect(res.statusCode).toBe(404);
    expect(res.body.error).toMatch(/no encontrada/i);
  });

  test('calls writeData to persist the state change', async () => {
    await request(app)
      .patch('/api/reto-c/solicitudes/1/estado')
      .send({ estadoNuevo: 'Resuelta' });
    expect(writeData).toHaveBeenCalledTimes(1);
  });
});

// =====================================================================
// GET /api/reto-c/solicitudes/:id/historial
// =====================================================================
describe('GET /api/reto-c/solicitudes/:id/historial', () => {
  test('returns 200 with historial array for existing solicitud', async () => {
    const res = await request(app).get('/api/reto-c/solicitudes/1/historial');
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBe(1); // only 1 history entry for id=1 in baseData
  });

  test('returns historial sorted by fechaCambio ascending', async () => {
    const res = await request(app).get('/api/reto-c/solicitudes/2/historial');
    expect(res.statusCode).toBe(200);
    expect(res.body.length).toBe(2);
    const dates = res.body.map((h) => new Date(h.fechaCambio).getTime());
    expect(dates[0]).toBeLessThanOrEqual(dates[1]);
  });

  test('historial entries contain required fields', async () => {
    const res = await request(app).get('/api/reto-c/solicitudes/1/historial');
    const entry = res.body[0];
    expect(entry).toHaveProperty('solicitudId');
    expect(entry).toHaveProperty('estadoNuevo');
    expect(entry).toHaveProperty('usuario');
    expect(entry).toHaveProperty('fechaCambio');
  });

  test('returns 404 for non-existent solicitud', async () => {
    const res = await request(app).get('/api/reto-c/solicitudes/9999/historial');
    expect(res.statusCode).toBe(404);
    expect(res.body.error).toMatch(/no encontrada/i);
  });
});
