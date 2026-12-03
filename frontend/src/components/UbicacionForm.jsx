export const UBICACION_INICIAL = {
  provincia: '',
  localidad: '',
  nombreLugar: '',
  direccion: '',
  referencia: ''
};

export function validarUbicacionCliente(ubicacion) {
  if (!ubicacion.provincia || ubicacion.provincia.trim().length < 2) {
    return 'La provincia debe tener al menos 2 caracteres.';
  }
  if (!ubicacion.localidad || ubicacion.localidad.trim().length < 2) {
    return 'La localidad debe tener al menos 2 caracteres.';
  }
  if (!ubicacion.nombreLugar || ubicacion.nombreLugar.trim().length < 2) {
    return 'El nombre del espacio público debe tener al menos 2 caracteres.';
  }
  if (!ubicacion.direccion || ubicacion.direccion.trim().length < 3) {
    return 'La dirección del espacio público debe tener al menos 3 caracteres.';
  }
  return '';
}

function UbicacionForm({ ubicacion, onChange, prefijoId = 'ub' }) {
  function handleFieldChange(event) {
    const { name, value } = event.target;
    onChange({
      ...ubicacion,
      [name]: value
    });
  }

  return (
    <fieldset className="ubicacion-fieldset">
      <legend className="ubicacion-legend">Ubicación en espacio público</legend>
      <p className="form-help" style={{ marginBottom: '16px' }}>
        Ingresá únicamente espacios públicos (plazas, parques, cafés, bibliotecas
        abiertas). Nunca cargues domicilios particulares.
      </p>

      <div className="grid-2">
        <div className="form-group">
          <label htmlFor={`${prefijoId}-provincia`} className="form-label">
            Provincia *
          </label>
          <input
            id={`${prefijoId}-provincia`}
            name="provincia"
            type="text"
            className="form-input"
            placeholder="Ej: Buenos Aires"
            value={ubicacion.provincia}
            onChange={handleFieldChange}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor={`${prefijoId}-localidad`} className="form-label">
            Localidad *
          </label>
          <input
            id={`${prefijoId}-localidad`}
            name="localidad"
            type="text"
            className="form-input"
            placeholder="Ej: CABA / Quilmes"
            value={ubicacion.localidad}
            onChange={handleFieldChange}
            required
          />
        </div>
      </div>

      <div className="grid-2">
        <div className="form-group">
          <label htmlFor={`${prefijoId}-nombreLugar`} className="form-label">
            Nombre del lugar *
          </label>
          <input
            id={`${prefijoId}-nombreLugar`}
            name="nombreLugar"
            type="text"
            className="form-input"
            placeholder="Ej: Parque Centenario"
            value={ubicacion.nombreLugar}
            onChange={handleFieldChange}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor={`${prefijoId}-direccion`} className="form-label">
            Dirección del lugar público *
          </label>
          <input
            id={`${prefijoId}-direccion`}
            name="direccion"
            type="text"
            className="form-input"
            placeholder="Ej: Av. Díaz Vélez 4800"
            value={ubicacion.direccion}
            onChange={handleFieldChange}
            required
          />
        </div>
      </div>

      <div className="form-group" style={{ marginBottom: 0 }}>
        <label htmlFor={`${prefijoId}-referencia`} className="form-label">
          Referencia adicional (opcional)
        </label>
        <input
          id={`${prefijoId}-referencia`}
          name="referencia"
          type="text"
          className="form-input"
          placeholder="Ej: En el banco cerca de la fuente principal"
          value={ubicacion.referencia}
          onChange={handleFieldChange}
        />
      </div>
    </fieldset>
  );
}

export default UbicacionForm;
