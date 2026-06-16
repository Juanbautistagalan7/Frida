# Gestor de Solicitudes Internas — Reto C

Sistema de gestión de solicitudes internas para empresas, con frontend React y backend Express. Toda la persistencia se realiza en un archivo JSON local: **no requiere PostgreSQL, Docker ni ninguna base de datos externa**.

---

## Tabla de contenidos

1. [Requisitos previos](#requisitos-previos)
2. [Instalación](#instalación)
3. [Cómo correr el proyecto](#cómo-correr-el-proyecto)
4. [Cómo correr los tests](#cómo-correr-los-tests)
5. [Características principales](#características-principales)
6. [Estructura del proyecto](#estructura-del-proyecto)
7. [Persistencia local](#persistencia-local)
8. [Endpoints del backend](#endpoints-del-backend)

---

## Requisitos previos

- **Node.js** v18 o superior
- **npm** v9 o superior
- No se necesita PostgreSQL, Docker ni ningún servicio externo

---

## Instalación

Clonar el repositorio e instalar dependencias para ambos proyectos:

```bash
# 1. Instalar dependencias del backend
cd backend
npm install

# 2. Instalar dependencias del frontend
cd ../frontend
npm install
```

---

## Cómo correr el proyecto

Se deben iniciar **dos terminales** en paralelo:

### Terminal 1 — Backend (Express)

```bash
cd backend
npm run dev
```

El servidor quedará disponible en: `http://localhost:3001`

### Terminal 2 — Frontend (Vite + React)

```bash
cd frontend
npm run dev
```

La aplicación quedará disponible en: `http://localhost:5173`

> El frontend está configurado con un proxy en `vite.config.js` que redirige `/api` hacia el backend en `localhost:3001`, por lo que no hay conflictos de CORS en desarrollo.

---

## Cómo correr los tests

Los tests están en el backend y usan **Jest** + **Supertest**. La base de datos está completamente _mockeada_, por lo que los tests no modifican ningún archivo real.

```bash
cd backend
npm test
```

### Resultado esperado

```
Tests:       24 passed, 24 total
Coverage:    ~89% statements, ~95% branches
```

Para correr los tests en modo watch (durante desarrollo):

```bash
cd backend
npm run test:watch
```

---

## Características principales

| Funcionalidad | Descripción |
|---|---|
| **Creación de solicitudes** | Formulario con validación de campos requeridos, email y SLA automático |
| **Bandeja de solicitudes** | Tabla con todas las solicitudes, cambio de estado inline |
| **Filtros** | Filtrar por tipo de solicitud y por urgencia sin recargar la página |
| **Vista detalle** | Modal con todos los campos de la solicitud |
| **Historial de cambios** | Timeline con cada cambio de estado, usuario y timestamp |
| **Dashboard / KPIs** | Cards con conteo por estado, urgencia y tipo de solicitud |
| **Indicadores visuales** | Urgencia con colores (rojo/amarillo/verde) y estados con badges |
| **Mensaje sin resultados** | Aviso cuando los filtros no devuelven solicitudes |
| **Persistencia local** | Datos guardados en `backend/data/retoC.json` |

---

## Estructura del proyecto

```
Frida-challenge-3/
├── backend/
│   ├── __tests__/
│   │   └── api.test.js        # Tests de endpoints (Jest + Supertest)
│   ├── data/
│   │   └── retoC.json         # Base de datos JSON local
│   ├── routes/
│   │   └── retoC.js           # Router Express con todos los endpoints
│   ├── utils/
│   │   └── db.js              # Lectura/escritura del JSON
│   ├── server.js              # Punto de entrada del servidor
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── BandejaSolicitudes.jsx   # Tabla + filtros + cambio de estado
│   │   │   ├── DetalleSolicitudModal.jsx # Modal de detalle + historial
│   │   │   ├── HistorialModal.jsx        # Modal de historial (legado)
│   │   │   ├── KpiPanel.jsx              # Dashboard con KPIs
│   │   │   └── NuevaSolicitudForm.jsx    # Formulario de nueva solicitud
│   │   ├── pages/
│   │   │   └── RetoC.jsx               # Página principal
│   │   ├── services/
│   │   │   └── retoCApi.js             # Capa de acceso a la API
│   │   ├── App.css                     # Estilos globales
│   │   └── App.jsx
│   ├── vite.config.js                  # Proxy /api → backend
│   └── package.json
│
└── README.md
```

---

## Persistencia local

Todos los datos se almacenan en `backend/data/retoC.json`. Este archivo incluye:

- **areas**: Catálogo de áreas de la empresa
- **tiposSolicitud**: Tipos de solicitud con SLA configurado
- **solicitudes**: Todas las solicitudes creadas
- **historialSolicitudes**: Registro completo de cambios de estado
- **_meta**: Contadores para IDs y secuencias de tickets

El archivo viene con datos de muestra listos para usar. Al crear o actualizar solicitudes, el archivo se actualiza automáticamente.

---

## Endpoints del backend

Base URL: `http://localhost:3001/api/reto-c`

| Método | Ruta | Descripción |
|--------|------|-------------|
| `GET` | `/catalogos` | Retorna áreas y tipos de solicitud |
| `GET` | `/solicitudes` | Lista todas las solicitudes (orden descendente por fecha) |
| `POST` | `/solicitudes` | Crea una nueva solicitud |
| `PATCH` | `/solicitudes/:id/estado` | Actualiza el estado de una solicitud |
| `GET` | `/solicitudes/:id/historial` | Retorna el historial de cambios de una solicitud |

### Health check

```
GET http://localhost:3001/api/health
```

Retorna `{ "status": "ok", "timestamp": "..." }`
