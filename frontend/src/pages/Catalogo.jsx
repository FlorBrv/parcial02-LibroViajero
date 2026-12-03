import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { obtenerLibros } from '../service/api.js';
import BookCard from '../components/BookCard.jsx';
import AlertMessage from '../components/AlertMessage.jsx';
import mascota from '../assets/mascota.png';

function Catalogo() {
  const { autenticado } = useAuth();

  const [libros, setLibros] = useState([]);
  const [filtros, setFiltros] = useState({
    titulo: '',
    autor: '',
    genero: ''
  });
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  async function cargarLibros(filtrosAplicar = {}) {
    try {
      setCargando(true);
      setError('');
      const respuesta = await obtenerLibros(filtrosAplicar);
      setLibros(Array.isArray(respuesta?.data) ? respuesta.data : []);
    } catch (err) {
      setError(err.message || 'No pudimos cargar el catálogo de libros.');
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    cargarLibros();
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;
    setFiltros((prev) => ({ ...prev, [name]: value }));
  }

  function handleBuscar(event) {
    event.preventDefault();
    cargarLibros({
      titulo: filtros.titulo.trim(),
      autor: filtros.autor.trim(),
      genero: filtros.genero.trim()
    });
  }

  function handleLimpiar() {
    const vacio = { titulo: '', autor: '', genero: '' };
    setFiltros(vacio);
    cargarLibros();
  }

  const hayFiltrosActivos = Boolean(
    filtros.titulo.trim() || filtros.autor.trim() || filtros.genero.trim()
  );

  return (
    <section className="section">
      <div className="container">
        <div className="page-header-row">
          <div>
            <span className="section-eyebrow">Catálogo de obras</span>
            <h1>Descubrí libros viajeros</h1>
            <p className="text-muted">
              {autenticado
                ? 'Buscá por título, autor o género y entrá al detalle de cada obra para ver sus ejemplares y ubicaciones públicas.'
                : 'Explorá los libros registrados en la comunidad. Iniciá sesión para consultar ejemplares físicos y dónde encontrarlos.'}
            </p>
          </div>

          {autenticado && (
            <div className="page-header-actions">
              <Link to="/hallazgo" className="btn btn-secondary">
                Encontré un libro
              </Link>
              <Link to="/mis-ejemplares" className="btn btn-primary">
                Mis ejemplares
              </Link>
            </div>
          )}
        </div>

        {/* Barra de búsqueda y filtros */}
        <form onSubmit={handleBuscar} className="filtros-card">
          <div className="filtros-grid">
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label htmlFor="filtro-titulo" className="form-label">
                Título
              </label>
              <input
                id="filtro-titulo"
                name="titulo"
                type="text"
                className="form-input"
                placeholder="Ej: Rayuela"
                value={filtros.titulo}
                onChange={handleChange}
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label htmlFor="filtro-autor" className="form-label">
                Autor
              </label>
              <input
                id="filtro-autor"
                name="autor"
                type="text"
                className="form-input"
                placeholder="Ej: Julio Cortázar"
                value={filtros.autor}
                onChange={handleChange}
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label htmlFor="filtro-genero" className="form-label">
                Género
              </label>
              <input
                id="filtro-genero"
                name="genero"
                type="text"
                className="form-input"
                placeholder="Ej: Novela, Cuento..."
                value={filtros.genero}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="filtros-actions">
            <button type="submit" className="btn btn-primary btn-sm">
              Buscar
            </button>
            {hayFiltrosActivos && (
              <button
                type="button"
                onClick={handleLimpiar}
                className="btn btn-secondary btn-sm"
              >
                Limpiar filtros
              </button>
            )}
          </div>
        </form>

        <AlertMessage tipo="error" mensaje={error} />

        {cargando ? (
          <p className="text-muted">Cargando catálogo...</p>
        ) : libros.length === 0 ? (
          <div className="estado-centrado" style={{ marginTop: '24px' }}>
            <img
              src={mascota}
              alt="Mascota de LibroViajero"
              className="estado-mascota"
            />
            <h2>No encontramos libros con esos filtros</h2>
            <p className="text-muted">
              Probá con otras palabras o limpiá los filtros para ver todas las obras.
            </p>
            {hayFiltrosActivos && (
              <button
                type="button"
                onClick={handleLimpiar}
                className="btn btn-primary"
              >
                Ver todo el catálogo
              </button>
            )}
          </div>
        ) : (
          <>
            <p className="text-muted" style={{ marginBottom: '20px' }}>
              Mostrando <strong>{libros.length}</strong>{' '}
              {libros.length === 1 ? 'obra' : 'obras'}.
            </p>
            <div className="grid-3">
              {libros.map((libro) => (
                <BookCard key={libro._id} libro={libro} />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}

export default Catalogo;
