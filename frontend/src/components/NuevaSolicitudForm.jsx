import { useState } from 'react';
import { createSolicitud } from '../services/retoCApi';

const URGENCIAS = ['Alta', 'Media', 'Baja'];

const INITIAL_FORM = {
  titulo: '',
  tipoSolicitudId: '',
  urgencia: '',
  descripcion: '',
  solicitante: '',
  emailSolicitante: '',
  areaSolicitanteId: '',
};

export default function NuevaSolicitudForm({ catalogos, onCreated }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const areas = catalogos?.areas || [];
  const tiposSolicitud = catalogos?.tiposSolicitud || [];

  function validate() {
    const e = {};
    if (!form.titulo.trim()) e.titulo = 'El título es requerido';
    if (!form.tipoSolicitudId) e.tipoSolicitudId = 'Seleccioná un tipo de solicitud';
    if (!form.urgencia) e.urgencia = 'Seleccioná la urgencia';
    if (!form.descripcion.trim()) e.descripcion = 'La descripción es requerida';
    if (!form.solicitante.trim()) e.solicitante = 'El solicitante es requerido';
    if (!form.emailSolicitante.trim()) {
      e.emailSolicitante = 'El email es requerido';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.emailSolicitante)) {
      e.emailSolicitante = 'El email no es válido';
    }
    if (!form.areaSolicitanteId) e.areaSolicitanteId = 'Seleccioná el área solicitante';
    return e;
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSuccessMsg('');
    setErrorMsg('');
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setSubmitting(true);
    try {
      await createSolicitud({
        ...form,
        tipoSolicitudId: Number(form.tipoSolicitudId),
        areaSolicitanteId: Number(form.areaSolicitanteId),
      });
      setSuccessMsg('✅ Solicitud creada correctamente.');
      setForm(INITIAL_FORM);
      setErrors({});
      onCreated();
    } catch (err) {
      setErrorMsg(err.message || 'Error al crear la solicitud');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="form-container">
      <h2 className="section-title">Nueva Solicitud</h2>
      {successMsg && <div className="alert alert-success">{successMsg}</div>}
      {errorMsg && <div className="alert alert-error">{errorMsg}</div>}

      <form onSubmit={handleSubmit} noValidate>
        <div className="form-grid">
          {/* Título */}
          <div className="form-field">
            <label htmlFor="titulo">Título *</label>
            <input
              id="titulo"
              name="titulo"
              type="text"
              value={form.titulo}
              onChange={handleChange}
              placeholder="Describe brevemente la solicitud"
              className={errors.titulo ? 'input-error' : ''}
            />
            {errors.titulo && <span className="field-error">{errors.titulo}</span>}
          </div>

          {/* Tipo de solicitud */}
          <div className="form-field">
            <label htmlFor="tipoSolicitudId">Tipo de solicitud *</label>
            <select
              id="tipoSolicitudId"
              name="tipoSolicitudId"
              value={form.tipoSolicitudId}
              onChange={handleChange}
              className={errors.tipoSolicitudId ? 'input-error' : ''}
            >
              <option value="">-- Seleccionar --</option>
              {tiposSolicitud.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.nombre}
                </option>
              ))}
            </select>
            {errors.tipoSolicitudId && (
              <span className="field-error">{errors.tipoSolicitudId}</span>
            )}
          </div>

          {/* Urgencia */}
          <div className="form-field">
            <label htmlFor="urgencia">Urgencia *</label>
            <select
              id="urgencia"
              name="urgencia"
              value={form.urgencia}
              onChange={handleChange}
              className={errors.urgencia ? 'input-error' : ''}
            >
              <option value="">-- Seleccionar --</option>
              {URGENCIAS.map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </select>
            {errors.urgencia && <span className="field-error">{errors.urgencia}</span>}
          </div>

          {/* Solicitante */}
          <div className="form-field">
            <label htmlFor="solicitante">Solicitante *</label>
            <input
              id="solicitante"
              name="solicitante"
              type="text"
              value={form.solicitante}
              onChange={handleChange}
              placeholder="Nombre completo"
              className={errors.solicitante ? 'input-error' : ''}
            />
            {errors.solicitante && (
              <span className="field-error">{errors.solicitante}</span>
            )}
          </div>

          {/* Email */}
          <div className="form-field">
            <label htmlFor="emailSolicitante">Email del solicitante *</label>
            <input
              id="emailSolicitante"
              name="emailSolicitante"
              type="email"
              value={form.emailSolicitante}
              onChange={handleChange}
              placeholder="correo@empresa.com"
              className={errors.emailSolicitante ? 'input-error' : ''}
            />
            {errors.emailSolicitante && (
              <span className="field-error">{errors.emailSolicitante}</span>
            )}
          </div>

          {/* Área solicitante */}
          <div className="form-field">
            <label htmlFor="areaSolicitanteId">Área solicitante *</label>
            <select
              id="areaSolicitanteId"
              name="areaSolicitanteId"
              value={form.areaSolicitanteId}
              onChange={handleChange}
              className={errors.areaSolicitanteId ? 'input-error' : ''}
            >
              <option value="">-- Seleccionar --</option>
              {areas.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.nombre}
                </option>
              ))}
            </select>
            {errors.areaSolicitanteId && (
              <span className="field-error">{errors.areaSolicitanteId}</span>
            )}
          </div>

          {/* Descripción - full width */}
          <div className="form-field form-field-full">
            <label htmlFor="descripcion">Descripción *</label>
            <textarea
              id="descripcion"
              name="descripcion"
              rows={4}
              value={form.descripcion}
              onChange={handleChange}
              placeholder="Detallá el problema o necesidad..."
              className={errors.descripcion ? 'input-error' : ''}
            />
            {errors.descripcion && (
              <span className="field-error">{errors.descripcion}</span>
            )}
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" disabled={submitting} className="btn-primary">
            {submitting ? 'Guardando...' : 'Crear Solicitud'}
          </button>
        </div>
      </form>
    </div>
  );
}
