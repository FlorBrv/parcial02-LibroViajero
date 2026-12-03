import { useState } from 'react';
import { Link } from 'react-router-dom';
import { registrarHallazgo } from '../service/api.js';
import AlertMessage from '../components/AlertMessage.jsx';

function RegistrarHallazgo() {
  const [codigo, setCodigo] = useState('');
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const [hallazgoExitoso, setHallazgoExitoso] = useState(null);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setHallazgoExitoso(null);

    const codigoLimpio = codigo.trim().toUpperCase();
    if (codigoLimpio.length < 3) {
      setError('Ingresá el código único completo de la etiqueta (al menos 3 caracteres).');
      return;
    }

    try {
      setCargando(true);
      const respuesta = await registrarHallazgo(codigoLimpio);
      setHallazgoExitoso(respuesta?.data || null);
      setCodigo('');
    } catch (err) {
      setError(err.message || 'No se pudo registrar el hallazgo.');
    } finally {
      setCargando(false);
    }
  }

  return (
    <section className="section">
      <div className="container">
        <div className="etiqueta-grid">
          <div className="card">
            <span className="section-eyebrow">Registro de hallazgo</span>
            <h1>¡Encontré un libro viajero!</h1>
            <p className="text-muted" style={{ marginBottom: '20px' }}>
              Ingresá el código único que aparece en la etiqueta física del ejemplar para
              marcarlo <strong>En lectura</strong> a tu nombre.
            </p>

            <AlertMessage tipo="error" mensaje={error} />

            {hallazgoExitoso && (
              <div className="alert alert-success" role="alert">
                <p style={{ marginBottom: '6px' }}>
                  <strong>¡Hallazgo registrado con éxito!</strong>
                </p>
                <p style={{ marginBottom: '12px' }}>
                  Ahora tenés en lectura{' '}
                  <strong>{hallazgoExitoso.libro?.titulo || 'este ejemplar'}</strong> (
                  {hallazgoExitoso.codigo}). Cuando termines, podés liberarlo desde{' '}
                  <em>Mis lecturas</em>.
                </p>
                <Link to="/mis-lecturas" className="btn btn-primary btn-sm">
                  Ir a Mis lecturas
                </Link>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <div className="form-group">
                <label htmlFor="hallazgo-codigo" className="form-label">
                  Código de circulación
                </label>
                <input
                  id="hallazgo-codigo"
                  type="text"
                  className="form-input hallazgo-input"
                  placeholder="Ej: LV-101"
                  value={codigo}
                  onChange={(e) => setCodigo(e.target.value.toUpperCase())}
                  required
                />
                <span className="form-help">
                  Ingresá el código exactamente como figura en la etiqueta del libro
                  físico.
                </span>
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={cargando}
              >
                {cargando ? 'Verificando código...' : 'Registrar hallazgo'}
              </button>
            </form>
          </div>

          <div className="etiqueta-fisica" aria-label="Referencia visual de etiqueta física">
            <p className="etiqueta-marca">LibroViajero</p>
            <p className="text-muted" style={{ marginBottom: '8px' }}>
              ¿Dónde encuentro el código?
            </p>
            <p style={{ marginBottom: '4px', fontWeight: 700 }}>
              Buscá esta etiqueta dentro del libro:
            </p>
            <div className="etiqueta-codigo">LV-XXXXXXXX</div>
            <p className="text-muted" style={{ margin: 0, fontSize: '0.9rem' }}>
              Si el libro ya fue encontrado por otro lector, el sistema te avisará para
              evitar registros duplicados.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default RegistrarHallazgo;
