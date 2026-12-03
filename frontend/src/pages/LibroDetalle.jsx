import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { obtenerEjemplaresDeLibro, obtenerLibroPorId } from '../service/api.js';
import EjemplarCard from '../components/EjemplarCard.jsx';
import AlertMessage from '../components/AlertMessage.jsx';
import mascota from '../assets/mascota.png';

function LibroDetalle() {
  const { id } = useParams();
  const { autenticado } = useAuth();

  const [libro, setLibro] = useState(null);
  const [cargandoLibro, setCargandoLibro] = useState(true);
  const [errorLibro, setErrorLibro] = useState('');

  const [ejemplares, setEjemplares] = useState([]);
  const [filtroEstado, setFiltroEstado] = useState('');
  const [cargandoEjemplares, setCargandoEjemplares] = useState(false);
  const [errorEjemplares, setErrorEjemplares] = useState('');

  useEffect(() => {
    async function cargarLibro() {
      try {
        setCargandoLibro(true);
        setErrorLibro('');
        const respuesta = await obtenerLibroPorId(id);
        setLibro(respuesta?.data || null);
      } catch (err) {
        setErrorLibro(err.message || 'No pudimos cargar el detalle del libro.');
      } finally {
        setCargandoLibro(false);
      }
    }

    cargarLibro();
  }, [id]);

  useEffect(() => {
    if (!autenticado || !libro) {
      return;
    }

    async function cargarEjemplares() {
      try {
        setCargandoEjemplares(true);
        setErrorEjemplares('');
        const respuesta = await obtenerEjemplaresDeLibro(id, filtroEstado);
        setEjemplares(Array.isArray(respuesta?.data) ? respuesta.data : []);
      } catch (err) {
        setErrorEjemplares(
          err.message || 'No pudimos cargar los ejemplares de este libro.'
        );
      } finally {
        setCargandoEjemplares(false);
      }
    }

    cargarEjemplares();
  }, [id, autenticado, libro, filtroEstado]);

  if (cargandoLibro) {
    return (
      <section className="section">
        <div className="container">
          <p className="text-muted">Cargando información de la obra...</p>
        </div>
      </section>
    );
  }

  if (errorLibro || !libro) {
    return (
      <section className="container">
        <div className="estado-centrado">
          <img
            src={mascota}
            alt="Mascota de LibroViajero"
            className="estado-mascota"
          />
          <h1>Libro no encontrado</h1>
          <AlertMessage tipo="error" mensaje={errorLibro} />
          <Link to="/catalogo" className="btn btn-primary">
            Volver al catálogo
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="section">
      <div className="container">
        <p style={{ marginBottom: '20px' }}>
          <Link to="/catalogo">&lt; Volver al catálogo</Link>
        </p>

        {/* Ficha de la obra (pública) */}
        <article className="card detalle-libro-card">
          <span className="badge badge-genero">{libro.genero}</span>
          <h1 style={{ marginTop: '12px', marginBottom: '6px' }}>{libro.titulo}</h1>
          <p className="detalle-libro-autor">por {libro.autor}</p>
          <p className="detalle-libro-descripcion">{libro.descripcion}</p>
        </article>

        {/* Sección de ejemplares (protegida: solo usuarios autenticados) */}
        <div className="detalle-ejemplares-section">
          <div className="page-header-row">
            <div>
              <span className="section-eyebrow">Ejemplares físicos</span>
              <h2>Copias en circulación</h2>
            </div>

            {autenticado && (
              <div className="page-header-actions">
                <Link to="/hallazgo" className="btn btn-primary btn-sm">
                  Encontré un ejemplar
                </Link>
              </div>
            )}
          </div>

          {!autenticado ? (
            <div className="card-cream aviso-privado">
              <div>
                <h3 style={{ marginBottom: '8px' }}>
                  Iniciá sesión para ver los ejemplares y sus ubicaciones públicas
                </h3>
                <p className="text-muted" style={{ marginBottom: '18px' }}>
                  Para cuidar la circulación de los libros, las ubicaciones públicas de
                  los ejemplares solo están disponibles para lectores registrados.
                </p>
                <div className="hero-actions">
                  <Link to="/login" className="btn btn-primary">
                    Iniciar sesión
                  </Link>
                  <Link to="/register" className="btn btn-secondary">
                    Registrarme
                  </Link>
                </div>
              </div>
              <img
                src={mascota}
                alt="Mascota de LibroViajero"
                className="aviso-privado-mascota"
              />
            </div>
          ) : (
            <>
              <div className="estado-filtros" role="group" aria-label="Filtrar ejemplares por estado">
                {[
                  { valor: '', etiqueta: 'Todos' },
                  { valor: 'disponible', etiqueta: 'Disponible' },
                  { valor: 'en_lectura', etiqueta: 'En lectura' },
                  { valor: 'retirado', etiqueta: 'Retirado' }
                ].map((opcion) => (
                  <button
                    key={opcion.valor || 'todos'}
                    type="button"
                    onClick={() => setFiltroEstado(opcion.valor)}
                    className={`btn btn-sm ${
                      filtroEstado === opcion.valor ? 'btn-primary' : 'btn-secondary'
                    }`}
                  >
                    {opcion.etiqueta}
                  </button>
                ))}
              </div>

              <AlertMessage tipo="error" mensaje={errorEjemplares} />

              {cargandoEjemplares ? (
                <p className="text-muted">Cargando ejemplares...</p>
              ) : ejemplares.length === 0 ? (
                <div className="card-soft">
                  <p style={{ margin: 0 }}>
                    {filtroEstado
                      ? 'No hay ejemplares de este libro con el estado seleccionado.'
                      : 'Todavía no hay ejemplares físicos registrados para esta obra.'}
                  </p>
                </div>
              ) : (
                <div className="grid-2">
                  {ejemplares.map((ejemplar) => (
                    <EjemplarCard key={ejemplar._id} ejemplar={ejemplar} />
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}

export default LibroDetalle;
