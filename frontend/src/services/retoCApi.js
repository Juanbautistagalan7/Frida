const BASE_URL = '/api/reto-c';

async function handleResponse(res) {
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || `Error ${res.status}`);
  }
  return data;
}

export async function getCatalogos() {
  const res = await fetch(`${BASE_URL}/catalogos`);
  return handleResponse(res);
}

export async function getSolicitudes() {
  const res = await fetch(`${BASE_URL}/solicitudes`);
  return handleResponse(res);
}

export async function createSolicitud(payload) {
  const res = await fetch(`${BASE_URL}/solicitudes`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
}

export async function updateEstado(id, estadoNuevo, usuario = 'Operador', comentario = '') {
  const res = await fetch(`${BASE_URL}/solicitudes/${id}/estado`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ estadoNuevo, usuario, comentario }),
  });
  return handleResponse(res);
}

export async function getHistorial(id) {
  const res = await fetch(`${BASE_URL}/solicitudes/${id}/historial`);
  return handleResponse(res);
}
