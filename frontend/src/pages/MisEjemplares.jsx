import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  eliminarEjemplar,
  obtenerMisEjemplares,
  retirarEjemplar
} from '../service/api.js';
import EjemplarCard from '../components/EjemplarCard.jsx';
import AlertMessage from '../components/AlertMessage.jsx';
import mascota from '../assets/mascota.png';

function MisEjemplares() {
  const [ejemplares, setEjemplares] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [procesandoId, setProcesandoId] = useState('');

  async function cargarMisEjemplares() {
    try {
      setCargando(true);
      setError('');
      const respuesta = await obtenerMisEjemplares();
      setEjemplares(Array.isArray(respuesta?.data) ? respuesta.data : []);
    } catch (err) {
      setError(err.message || 'No pudimos cargar tus ejemplares.');
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    cargarMisEjemplares();
  }, []);

  async function handleRetirar(ejemplar) {
    const confirmado = window.confirm(
      `¿Querés retirar el ejemplar ${ejemplar.codigo} de circulación?`
    );
    if (!confirmado) return;

    try {
      setProcesandoId(ejemplar._id);
      setError('');
      setMensaje('');
      const respuesta = await retirarEjemplar(ejemplar._id);
      setMensaje(respuesta?.message || 'Ejemplar retirado correctamente.');
      await cargarMisEjemplares();
    } catch (err) {
      setError(err.message || 'No se pudo retirar el ejemplar.');
    } finally {
      setProcesandoId('');
    }
  }

  async function handleEliminar(ejemplar) {
    const confirmado = window.confirm(
      `¿Segura que querés eliminar el ejemplar ${ejemplar.codigo}? Esta acción no se puede deshacer.`
    );
    if (!confirmado) return;

    try {
      setProcesandoId(ejemplar._id);
      setError('');
      setMensaje('');
      const respuesta = await eliminarEjemplar(ejemplar._id);
      setMensaje(respuesta?.message || 'Ejemplar eliminado correctamente.');
      await cargarMisEjemplares();
    } catch (err) {
      setError(err.message || 'No se pudo eliminar el ejemplar.');
    } finally {
      setProcesandoId('');
    }
  }

  return (
    <section className="section">
      <div className="container">
        <div className="page-header-row">
          <div>
            <span className="section-eyebrow">Propietario original</span>
            <h1>Mis ejemplares</h1>
            <p className="text-muted">
              Administrá los ejemplares que sumaste a LibroViajero y consultá su código
              único para colocarlo en la etiqueta física del libro.
            </p>
          </div>

          <div className="page-header-actions">
            <Link to="/ejemplares/nuevo" className="btn btn-primary">
              + Registrar ejemplar
            </Link>
          </div>
        </div>

        <AlertMessage tipo="error" mensaje={error} />
        <AlertMessage tipo="success" mensaje={mensaje} />

        {cargando ? (
          <p className="text-muted">Cargando tus ejemplares...</p>
        ) : ejemplares.length === 0 ? (
          <div className="estado-centrado" style={{ marginTop: '24px' }}>
            <img
              src={mascota}
              alt="Mascota de LibroViajero"
              className="estado-mascota"
            />
            <h2>Todavía no registraste ningún ejemplar</h2>
            <p className="text-muted">
              Sumá tu primer libro físico para que empiece a viajar de lector en lector.
            </p>
            <Link to="/ejemplares/nuevo" className="btn btn-primary">
              Registrar mi primer ejemplar
            </Link>
          </div>
        ) : (
          <div className="grid-2">
            {ejemplares.map((ejemplar) => {
              const estaEnLectura = ejemplar.estado === 'en_lectura';
              const estaProcesando = procesandoId === ejemplar._id;

              return (
                <EjemplarCard
                  key={ejemplar._id}
                  ejemplar={ejemplar}
                  mostrarLibro={true}
                >
                  {!estaEnLectura && (
                    <Link
                      to={`/ejemplares/${ejemplar._id}/editar`}
                      className="btn btn-secondary btn-sm"
                    >
                      Editar
                    </Link>
                  )}

                  {ejemplar.estado === 'disponible' && (
                    <button
                      type="button"
                      onClick={() => handleRetirar(ejemplar)}
                      className="btn btn-outline btn-sm"
                      disabled={estaProcesando}
                    >
                      Retirar
                    </button>
                  )}

                  {!estaEnLectura && (
                    <button
                      type="button"
                      onClick={() => handleEliminar(ejemplar)}
                      className="btn btn-danger btn-sm"
                      disabled={estaProcesando}
                    >
                      Eliminar
                    </button>
                  )}

                  {estaEnLectura && (
                    <span className="form-help">
                      Mientras otra persona lo está leyendo no puede editarse ni
                      eliminarse.
                    </span>
                  )}
                </EjemplarCard>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

export default MisEjemplares;
