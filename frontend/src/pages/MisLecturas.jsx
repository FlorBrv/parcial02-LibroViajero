import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { liberarEjemplar, obtenerMisLecturas } from '../service/api.js';
import EjemplarCard from '../components/EjemplarCard.jsx';
import UbicacionForm, {
  UBICACION_INICIAL,
  validarUbicacionCliente
} from '../components/UbicacionForm.jsx';
import AlertMessage from '../components/AlertMessage.jsx';
import lecturaCafe from '../assets/lectura-cafe.png';

function MisLecturas() {
  const [lecturas, setLecturas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');

  const [ejemplarALiberar, setEjemplarALiberar] = useState(null);
  const [ubicacion, setUbicacion] = useState(UBICACION_INICIAL);
  const [errorLiberacion, setErrorLiberacion] = useState('');
  const [liberando, setLiberando] = useState(false);

  async function cargarLecturas() {
    try {
      setCargando(true);
      setError('');
      const respuesta = await obtenerMisLecturas();
      setLecturas(Array.isArray(respuesta?.data) ? respuesta.data : []);
    } catch (err) {
      setError(err.message || 'No pudimos cargar tus lecturas actuales.');
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    cargarLecturas();
  }, []);

  function abrirFormularioLiberar(ejemplar) {
    setEjemplarALiberar(ejemplar);
    setUbicacion(UBICACION_INICIAL);
    setErrorLiberacion('');
    setMensaje('');
  }

  function cancelarLiberacion() {
    setEjemplarALiberar(null);
    setUbicacion(UBICACION_INICIAL);
    setErrorLiberacion('');
  }

  async function handleLiberarSubmit(event) {
    event.preventDefault();
    setErrorLiberacion('');

    const errorValidacion = validarUbicacionCliente(ubicacion);
    if (errorValidacion) {
      setErrorLiberacion(errorValidacion);
      return;
    }

    try {
      setLiberando(true);
      const respuesta = await liberarEjemplar(ejemplarALiberar._id, {
        provincia: ubicacion.provincia.trim(),
        localidad: ubicacion.localidad.trim(),
        nombreLugar: ubicacion.nombreLugar.trim(),
        direccion: ubicacion.direccion.trim(),
        referencia: ubicacion.referencia.trim()
      });

      setMensaje(
        respuesta?.message ||
          '¡Ejemplar liberado con éxito! Ya está disponible para el próximo lector.'
      );
      setEjemplarALiberar(null);
      setUbicacion(UBICACION_INICIAL);
      await cargarLecturas();
    } catch (err) {
      setErrorLiberacion(err.message || 'No se pudo liberar el ejemplar.');
    } finally {
      setLiberando(false);
    }
  }

  return (
    <section className="section">
      <div className="container">
        <div className="page-header-row">
          <div>
            <span className="section-eyebrow">En tu poder</span>
            <h1>Mis lecturas actuales</h1>
            <p className="text-muted">
              Acá aparecen los libros viajeros que encontraste. Cuando termines de leer
              uno, liberalo en un espacio público para que continúe su viaje.
            </p>
          </div>

          <div className="page-header-actions">
            <Link to="/hallazgo" className="btn btn-primary">
              Encontré otro libro
            </Link>
          </div>
        </div>

        <AlertMessage tipo="error" mensaje={error} />
        <AlertMessage tipo="success" mensaje={mensaje} />

        {/* Formulario desplegable de liberación */}
        {ejemplarALiberar && (
          <div className="card-cream panel-liberar">
            <div className="page-header-row" style={{ marginBottom: '12px' }}>
              <div>
                <span className="section-eyebrow">Liberar ejemplar</span>
                <h2 style={{ marginBottom: '4px' }}>
                  {ejemplarALiberar.libro?.titulo} ({ejemplarALiberar.codigo})
                </h2>
                <p className="text-muted" style={{ margin: 0 }}>
                  Indicá en qué espacio público lo dejaste para que otro lector pueda
                  encontrarlo.
                </p>
              </div>
            </div>

            <AlertMessage tipo="error" mensaje={errorLiberacion} />

            <form onSubmit={handleLiberarSubmit} noValidate>
              <UbicacionForm
                ubicacion={ubicacion}
                onChange={setUbicacion}
                prefijoId="liberar-ub"
              />

              <div className="filtros-actions" style={{ marginTop: '20px' }}>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={liberando}
                >
                  {liberando ? 'Liberando...' : 'Confirmar liberación'}
                </button>
                <button
                  type="button"
                  onClick={cancelarLiberacion}
                  className="btn btn-secondary"
                  disabled={liberando}
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        )}

        {cargando ? (
          <p className="text-muted">Cargando tus lecturas...</p>
        ) : lecturas.length === 0 ? (
          <div className="estado-centrado" style={{ marginTop: '24px' }}>
            <img
              src={lecturaCafe}
              alt="Lectora disfrutando un libro en un café"
              className="estado-mascota"
              style={{ width: '170px' }}
            />
            <h2>No tenés libros en lectura ahora mismo</h2>
            <p className="text-muted">
              Explorá el catálogo para ver ejemplares disponibles o registrá el código de
              un libro físico que hayas encontrado.
            </p>
            <div className="hero-actions" style={{ justifyContent: 'center' }}>
              <Link to="/hallazgo" className="btn btn-primary">
                Registrar hallazgo
              </Link>
              <Link to="/catalogo" className="btn btn-secondary">
                Ver catálogo
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid-2">
            {lecturas.map((ejemplar) => (
              <EjemplarCard
                key={ejemplar._id}
                ejemplar={ejemplar}
                mostrarLibro={true}
              >
                <button
                  type="button"
                  onClick={() => abrirFormularioLiberar(ejemplar)}
                  className="btn btn-primary btn-sm"
                >
                  Liberar ejemplar
                </button>
              </EjemplarCard>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default MisLecturas;
