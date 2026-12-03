import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { obtenerLibros } from '../service/api.js';
import AlertMessage from '../components/AlertMessage.jsx';
import logo from '../assets/logo.png';
import plazaLibro from '../assets/plaza-libro.png';
import lecturaArbol from '../assets/lectura-arbol.png';
import bancoSonriente from '../assets/banco-sonriente.png';
import mascota from '../assets/mascota.png';

function Home() {
  const { autenticado } = useAuth();
  const [libros, setLibros] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function cargarLibrosDestacados() {
      try {
        setError('');
        const respuesta = await obtenerLibros();
        const lista = Array.isArray(respuesta?.data) ? respuesta.data : [];
        setLibros(lista.slice(0, 6));
      } catch (err) {
        setError(err.message || 'No pudimos cargar el catálogo de libros');
      } finally {
        setCargando(false);
      }
    }

    cargarLibrosDestacados();
  }, []);

  return (
    <div>
      {/* 01. Hero */}
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <span className="section-eyebrow">Historias en movimiento</span>
            <h1>Los libros también viajan, de lector en lector.</h1>
            <p className="hero-lead">
              LibroViajero fomenta la circulación y reutilización de libros físicos en
              espacios públicos. Encontrá un ejemplar, disfrutá su historia y liberalo
              para que siga viajando.
            </p>
            <div className="hero-actions">
              <Link to="/catalogo" className="btn btn-primary">
                Explorar catálogo
              </Link>
              {autenticado ? (
                <Link to="/hallazgo" className="btn btn-secondary">
                  Encontré un libro
                </Link>
              ) : (
                <Link to="/register" className="btn btn-secondary">
                  Crear cuenta gratis
                </Link>
              )}
            </div>
          </div>

          <div className="hero-visual">
            <img
              src={logo}
              alt="Logotipo ilustrado de LibroViajero"
              className="hero-logo"
            />
          </div>
        </div>
      </section>

      {/* 02. Cómo funciona */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <span className="section-eyebrow">Cómo funciona</span>
            <h2>Encontrá, leé y liberá</h2>
            <p className="text-muted">
              No es una biblioteca con fechas de devolución: cada libro físico circula
              libremente por tu comunidad.
            </p>
          </div>

          <div className="grid-3">
            <article className="paso-card">
              <img
                src={plazaLibro}
                alt="Libro esperando en un banco de plaza"
                className="paso-ilustracion"
              />
              <span className="paso-numero">Paso 01</span>
              <h3>Encontrá un ejemplar</h3>
              <p className="text-muted">
                Ingresá con tu cuenta para descubrir dónde hay ejemplares liberados en
                plazas, parques y cafés públicos.
              </p>
            </article>

            <article className="paso-card">
              <img
                src={lecturaArbol}
                alt="Lectora disfrutando un libro bajo un árbol"
                className="paso-ilustracion"
              />
              <span className="paso-numero">Paso 02</span>
              <h3>Registrá tu hallazgo</h3>
              <p className="text-muted">
                Cuando lo tengas en tus manos, cargá el código único de su etiqueta
                física y disfrutá tu lectura.
              </p>
            </article>

            <article className="paso-card">
              <img
                src={bancoSonriente}
                alt="Libro viajero sonriendo sobre un banco de parque"
                className="paso-ilustracion"
              />
              <span className="paso-numero">Paso 03</span>
              <h3>Dejalo seguir viajando</h3>
              <p className="text-muted">
                Al terminar de leerlo, liberalo en un nuevo espacio público para que
                otra persona lo encuentre.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* 03. Vista previa del catálogo de libros (sin ejemplares ni ubicaciones para visitantes) */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <span className="section-eyebrow">Catálogo</span>
            <h2>Algunas obras que forman parte de la comunidad</h2>
            <p className="text-muted">
              {autenticado
                ? 'Entrá al catálogo completo para consultar ejemplares disponibles y sus ubicaciones públicas.'
                : 'Explorá las obras registradas. Iniciá sesión para consultar ejemplares físicos y sus ubicaciones públicas.'}
            </p>
          </div>

          <AlertMessage tipo="error" mensaje={error} />

          {cargando ? (
            <p className="text-muted">Cargando libros...</p>
          ) : libros.length === 0 ? (
            <div className="card-soft">
              <p className="text-muted" style={{ margin: 0 }}>
                Todavía no hay libros cargados en el catálogo.
              </p>
            </div>
          ) : (
            <div className="grid-3">
              {libros.map((libro) => (
                <article key={libro._id} className="libro-card">
                  <div>
                    <span className="badge badge-genero">{libro.genero}</span>
                    <h3 className="libro-card-titulo" style={{ marginTop: '10px' }}>
                      {libro.titulo}
                    </h3>
                    <p className="libro-card-autor">{libro.autor}</p>
                    <p className="libro-card-descripcion">{libro.descripcion}</p>
                  </div>
                  <div>
                    <Link to="/catalogo">Ver en el catálogo &gt;</Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 04. La etiqueta física */}
      <section className="section etiqueta-section">
        <div className="container etiqueta-grid">
          <div>
            <span className="section-eyebrow">La etiqueta física</span>
            <h2>El puente entre el libro real y la app</h2>
            <p>
              Cada ejemplar registrado tiene un <strong>código único</strong> que el
              propietario coloca dentro del libro antes de liberarlo.
            </p>
            <p className="text-muted">
              Por seguridad, ese código nunca se muestra a terceros en el catálogo: solo
              quien encuentra el libro físicamente puede leer la etiqueta y registrar su
              hallazgo.
            </p>
          </div>

          <div className="etiqueta-fisica" aria-label="Ejemplo ilustrativo de etiqueta física">
            <p className="etiqueta-marca">LibroViajero</p>
            <p className="text-muted" style={{ marginBottom: '8px' }}>
              ¡Este libro está viajando!
            </p>
            <p style={{ marginBottom: '4px', fontWeight: 700 }}>
              ¿Me encontraste? Registrá mi hallazgo:
            </p>
            <div className="etiqueta-codigo">LV-XXXXXXXX</div>
            <p className="text-muted" style={{ margin: 0, fontSize: '0.9rem' }}>
              Leeme y dejame viajar.
            </p>
          </div>
        </div>
      </section>

      {/* 05. Invitación a participar */}
      <section className="section">
        <div className="container">
          <div className="cta-banner">
            <div>
              <span className="section-eyebrow">Sumate al viaje</span>
              <h2>¿Tenés un libro listo para una nueva aventura?</h2>
              <p className="text-muted" style={{ marginBottom: '20px' }}>
                Las buenas historias merecen seguir viajando. Creá tu cuenta y liberá tu
                primer ejemplar en un espacio público.
              </p>
              {autenticado ? (
                <Link to="/mis-ejemplares" className="btn btn-primary">
                  Ir a mis ejemplares
                </Link>
              ) : (
                <Link to="/register" className="btn btn-primary">
                  Registrarme ahora
                </Link>
              )}
            </div>
            <img
              src={mascota}
              alt="Mascota LibroViajero con su valija"
              className="cta-mascota"
            />
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;
