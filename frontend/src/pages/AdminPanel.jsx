import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import {
  actualizarLibro,
  actualizarUsuario,
  crearLibro,
  eliminarEjemplar,
  eliminarLibro,
  eliminarUsuario,
  obtenerLibros,
  obtenerTodosLosEjemplares,
  obtenerUsuarios,
  retirarEjemplar
} from '../service/api.js';
import EjemplarCard from '../components/EjemplarCard.jsx';
import AlertMessage from '../components/AlertMessage.jsx';

const LIBRO_FORM_INICIAL = {
  titulo: '',
  autor: '',
  genero: '',
  descripcion: ''
};

function AdminPanel() {
  const { user } = useAuth();
  const [pestana, setPestana] = useState('usuarios');

  // Estados generales de mensajes
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [cargando, setCargando] = useState(false);

  // Datos de las 3 entidades
  const [usuarios, setUsuarios] = useState([]);
  const [libros, setLibros] = useState([]);
  const [ejemplares, setEjemplares] = useState([]);

  // Filtros de ejemplares en Admin
  const [filtroEstado, setFiltroEstado] = useState('');
  const [filtroCodigo, setFiltroCodigo] = useState('');

  // Formulario de creación / edición de libros
  const [libroEditandoId, setLibroEditandoId] = useState(null);
  const [libroForm, setLibroForm] = useState(LIBRO_FORM_INICIAL);
  const [guardandoLibro, setGuardandoLibro] = useState(false);

  async function cargarUsuarios() {
    try {
      setCargando(true);
      setError('');
      const resp = await obtenerUsuarios();
      setUsuarios(Array.isArray(resp?.data) ? resp.data : []);
    } catch (err) {
      setError(err.message || 'No se pudieron cargar los usuarios.');
    } finally {
      setCargando(false);
    }
  }

  async function cargarLibros() {
    try {
      setCargando(true);
      setError('');
      const resp = await obtenerLibros();
      setLibros(Array.isArray(resp?.data) ? resp.data : []);
    } catch (err) {
      setError(err.message || 'No se pudieron cargar los libros.');
    } finally {
      setCargando(false);
    }
  }

  async function cargarEjemplares(estadoParam = filtroEstado, codigoParam = filtroCodigo) {
    try {
      setCargando(true);
      setError('');
      const resp = await obtenerTodosLosEjemplares({
        estado: estadoParam,
        codigo: codigoParam.trim()
      });
      setEjemplares(Array.isArray(resp?.data) ? resp.data : []);
    } catch (err) {
      setError(err.message || 'No se pudieron cargar los ejemplares.');
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    setError('');
    setMensaje('');

    if (pestana === 'usuarios') {
      cargarUsuarios();
    } else if (pestana === 'libros') {
      cargarLibros();
    } else if (pestana === 'ejemplares') {
      cargarEjemplares(filtroEstado, filtroCodigo);
    }
  }, [pestana]);

  // --- Acciones de Usuarios ---
  async function handleCambiarRol(usuario) {
    const nuevoRol = usuario.role === 'admin' ? 'user' : 'admin';
    const confirmado = window.confirm(
      `¿Cambiar el rol de ${usuario.nombre} a "${nuevoRol}"?`
    );
    if (!confirmado) return;

    try {
      setError('');
      setMensaje('');
      await actualizarUsuario(usuario._id, {
        nombre: usuario.nombre,
        email: usuario.email,
        ciudad: usuario.ciudad,
        role: nuevoRol
      });
      setMensaje(`Rol de ${usuario.nombre} actualizado a "${nuevoRol}".`);
      await cargarUsuarios();
    } catch (err) {
      setError(err.message || 'No se pudo cambiar el rol del usuario.');
    }
  }

  async function handleEliminarUsuario(usuario) {
    const confirmado = window.confirm(
      `¿Eliminar al usuario ${usuario.nombre} (${usuario.email})?`
    );
    if (!confirmado) return;

    try {
      setError('');
      setMensaje('');
      const resp = await eliminarUsuario(usuario._id);
      setMensaje(resp?.message || 'Usuario eliminado correctamente.');
      await cargarUsuarios();
    } catch (err) {
      setError(err.message || 'No se pudo eliminar el usuario.');
    }
  }

  // --- Acciones de Libros ---
  function handleLibroFormChange(event) {
    const { name, value } = event.target;
    setLibroForm((prev) => ({ ...prev, [name]: value }));
  }

  function empezarEditarLibro(libro) {
    setLibroEditandoId(libro._id);
    setLibroForm({
      titulo: libro.titulo || '',
      autor: libro.autor || '',
      genero: libro.genero || '',
      descripcion: libro.descripcion || ''
    });
    setError('');
    setMensaje('');
  }

  function cancelarEdicionLibro() {
    setLibroEditandoId(null);
    setLibroForm(LIBRO_FORM_INICIAL);
  }

  async function handleGuardarLibro(event) {
    event.preventDefault();
    setError('');
    setMensaje('');

    if (libroForm.titulo.trim().length < 2) {
      setError('El título debe tener al menos 2 caracteres.');
      return;
    }
    if (libroForm.autor.trim().length < 2) {
      setError('El autor debe tener al menos 2 caracteres.');
      return;
    }
    if (libroForm.genero.trim().length < 2) {
      setError('El género debe tener al menos 2 caracteres.');
      return;
    }
    if (libroForm.descripcion.trim().length < 10) {
      setError('La descripción debe tener al menos 10 caracteres.');
      return;
    }

    const payload = {
      titulo: libroForm.titulo.trim(),
      autor: libroForm.autor.trim(),
      genero: libroForm.genero.trim(),
      descripcion: libroForm.descripcion.trim()
    };

    try {
      setGuardandoLibro(true);
      if (libroEditandoId) {
        await actualizarLibro(libroEditandoId, payload);
        setMensaje('Libro actualizado correctamente.');
      } else {
        await crearLibro(payload);
        setMensaje('Libro creado correctamente.');
      }
      cancelarEdicionLibro();
      await cargarLibros();
    } catch (err) {
      setError(err.message || 'No se pudo guardar el libro.');
    } finally {
      setGuardandoLibro(false);
    }
  }

  async function handleEliminarLibro(libro) {
    const confirmado = window.confirm(
      `¿Eliminar el libro "${libro.titulo}" del catálogo?`
    );
    if (!confirmado) return;

    try {
      setError('');
      setMensaje('');
      const resp = await eliminarLibro(libro._id);
      setMensaje(resp?.message || 'Libro eliminado correctamente.');
      await cargarLibros();
    } catch (err) {
      setError(err.message || 'No se pudo eliminar el libro.');
    }
  }

  // --- Acciones de Ejemplares ---
  function handleBuscarEjemplares(event) {
    event.preventDefault();
    cargarEjemplares(filtroEstado, filtroCodigo);
  }

  function handleFiltroEstadoChange(nuevoEstado) {
    setFiltroEstado(nuevoEstado);
    cargarEjemplares(nuevoEstado, filtroCodigo);
  }

  async function handleRetirarEjemplar(ejemplar) {
    const confirmado = window.confirm(
      `¿Retirar de circulación el ejemplar ${ejemplar.codigo}?`
    );
    if (!confirmado) return;

    try {
      setError('');
      setMensaje('');
      const resp = await retirarEjemplar(ejemplar._id);
      setMensaje(resp?.message || 'Ejemplar retirado correctamente.');
      await cargarEjemplares(filtroEstado, filtroCodigo);
    } catch (err) {
      setError(err.message || 'No se pudo retirar el ejemplar.');
    }
  }

  async function handleEliminarEjemplar(ejemplar) {
    const confirmado = window.confirm(
      `¿Eliminar definitivamente el ejemplar ${ejemplar.codigo}?`
    );
    if (!confirmado) return;

    try {
      setError('');
      setMensaje('');
      const resp = await eliminarEjemplar(ejemplar._id);
      setMensaje(resp?.message || 'Ejemplar eliminado correctamente.');
      await cargarEjemplares(filtroEstado, filtroCodigo);
    } catch (err) {
      setError(err.message || 'No se pudo eliminar el ejemplar.');
    }
  }

  return (
    <section className="section">
      <div className="container">
        <div className="page-header-row">
          <div>
            <span className="section-eyebrow">Administración</span>
            <h1>Panel de administración</h1>
            <p className="text-muted">
              Gestioná usuarios, obras del catálogo y moderación de ejemplares en
              circulación.
            </p>
          </div>
        </div>

        {/* Pestañas de administración */}
        <div className="admin-tabs" role="tablist" aria-label="Secciones de administración">
          <button
            type="button"
            role="tab"
            aria-selected={pestana === 'usuarios'}
            onClick={() => setPestana('usuarios')}
            className={`btn btn-sm ${
              pestana === 'usuarios' ? 'btn-primary' : 'btn-secondary'
            }`}
          >
            Usuarios ({usuarios.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={pestana === 'libros'}
            onClick={() => setPestana('libros')}
            className={`btn btn-sm ${
              pestana === 'libros' ? 'btn-primary' : 'btn-secondary'
            }`}
          >
            Libros ({libros.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={pestana === 'ejemplares'}
            onClick={() => setPestana('ejemplares')}
            className={`btn btn-sm ${
              pestana === 'ejemplares' ? 'btn-primary' : 'btn-secondary'
            }`}
          >
            Ejemplares ({ejemplares.length})
          </button>
        </div>

        <AlertMessage tipo="error" mensaje={error} />
        <AlertMessage tipo="success" mensaje={mensaje} />

        {/* Pestaña 1: Usuarios */}
        {pestana === 'usuarios' && (
          <div className="card">
            <h2>Gestión de usuarios</h2>
            {cargando ? (
              <p className="text-muted">Cargando usuarios...</p>
            ) : usuarios.length === 0 ? (
              <p className="text-muted">No hay usuarios registrados.</p>
            ) : (
              <div className="table-responsive">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Nombre</th>
                      <th>Email</th>
                      <th>Ciudad</th>
                      <th>Rol</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {usuarios.map((u) => {
                      const esPropio = String(u._id) === String(user?.id);
                      return (
                        <tr key={u._id}>
                          <td>
                            <strong>{u.nombre}</strong>
                            {esPropio ? ' (Vos)' : ''}
                          </td>
                          <td>{u.email}</td>
                          <td>{u.ciudad}</td>
                          <td>
                            <span
                              className={`badge ${
                                u.role === 'admin'
                                  ? 'badge-en-lectura'
                                  : 'badge-disponible'
                              }`}
                            >
                              {u.role === 'admin' ? 'Admin' : 'Lector'}
                            </span>
                          </td>
                          <td>
                            <div className="table-actions">
                              <button
                                type="button"
                                onClick={() => handleCambiarRol(u)}
                                className="btn btn-secondary btn-sm"
                                disabled={esPropio}
                                title={
                                  esPropio
                                    ? 'No podés cambiar tu propio rol'
                                    : 'Alternar rol'
                                }
                              >
                                {u.role === 'admin' ? 'Pasar a Lector' : 'Hacer Admin'}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleEliminarUsuario(u)}
                                className="btn btn-danger btn-sm"
                                disabled={esPropio}
                              >
                                Eliminar
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Pestaña 2: Libros */}
        {pestana === 'libros' && (
          <div className="admin-stack">
            <div className="card">
              <h2>{libroEditandoId ? 'Editar libro' : 'Agregar nuevo libro'}</h2>
              <form onSubmit={handleGuardarLibro} noValidate>
                <div className="grid-3">
                  <div className="form-group">
                    <label htmlFor="admin-libro-titulo" className="form-label">
                      Título *
                    </label>
                    <input
                      id="admin-libro-titulo"
                      name="titulo"
                      type="text"
                      className="form-input"
                      value={libroForm.titulo}
                      onChange={handleLibroFormChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="admin-libro-autor" className="form-label">
                      Autor *
                    </label>
                    <input
                      id="admin-libro-autor"
                      name="autor"
                      type="text"
                      className="form-input"
                      value={libroForm.autor}
                      onChange={handleLibroFormChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="admin-libro-genero" className="form-label">
                      Género *
                    </label>
                    <input
                      id="admin-libro-genero"
                      name="genero"
                      type="text"
                      className="form-input"
                      value={libroForm.genero}
                      onChange={handleLibroFormChange}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="admin-libro-desc" className="form-label">
                    Descripción *
                  </label>
                  <textarea
                    id="admin-libro-desc"
                    name="descripcion"
                    className="form-textarea"
                    value={libroForm.descripcion}
                    onChange={handleLibroFormChange}
                    required
                  />
                </div>

                <div className="filtros-actions">
                  <button
                    type="submit"
                    className="btn btn-primary btn-sm"
                    disabled={guardandoLibro}
                  >
                    {guardandoLibro
                      ? 'Guardando...'
                      : libroEditandoId
                        ? 'Guardar cambios'
                        : 'Crear libro'}
                  </button>
                  {libroEditandoId && (
                    <button
                      type="button"
                      onClick={cancelarEdicionLibro}
                      className="btn btn-secondary btn-sm"
                    >
                      Cancelar edición
                    </button>
                  )}
                </div>
              </form>
            </div>

            <div className="card">
              <h2>Catálogo de libros</h2>
              {cargando ? (
                <p className="text-muted">Cargando libros...</p>
              ) : libros.length === 0 ? (
                <p className="text-muted">No hay libros registrados.</p>
              ) : (
                <div className="table-responsive">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Título</th>
                        <th>Autor</th>
                        <th>Género</th>
                        <th>Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {libros.map((libro) => (
                        <tr key={libro._id}>
                          <td>
                            <Link to={`/libros/${libro._id}`}>{libro.titulo}</Link>
                          </td>
                          <td>{libro.autor}</td>
                          <td>
                            <span className="badge badge-genero">{libro.genero}</span>
                          </td>
                          <td>
                            <div className="table-actions">
                              <button
                                type="button"
                                onClick={() => empezarEditarLibro(libro)}
                                className="btn btn-secondary btn-sm"
                              >
                                Editar
                              </button>
                              <button
                                type="button"
                                onClick={() => handleEliminarLibro(libro)}
                                className="btn btn-danger btn-sm"
                              >
                                Eliminar
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Pestaña 3: Ejemplares */}
        {pestana === 'ejemplares' && (
          <div>
            <form onSubmit={handleBuscarEjemplares} className="filtros-card">
              <div className="admin-ejemplares-filtros">
                <div className="estado-filtros" style={{ marginBottom: 0 }}>
                  {[
                    { valor: '', etiqueta: 'Todos' },
                    { valor: 'disponible', etiqueta: 'Disponible' },
                    { valor: 'en_lectura', etiqueta: 'En lectura' },
                    { valor: 'retirado', etiqueta: 'Retirado' }
                  ].map((opcion) => (
                    <button
                      key={opcion.valor || 'todos'}
                      type="button"
                      onClick={() => handleFiltroEstadoChange(opcion.valor)}
                      className={`btn btn-sm ${
                        filtroEstado === opcion.valor ? 'btn-primary' : 'btn-secondary'
                      }`}
                    >
                      {opcion.etiqueta}
                    </button>
                  ))}
                </div>

                <div className="admin-buscar-codigo">
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Buscar por código exacto (ej: LV-101)"
                    value={filtroCodigo}
                    onChange={(e) => setFiltroCodigo(e.target.value.toUpperCase())}
                    aria-label="Buscar ejemplar por código"
                  />
                  <button type="submit" className="btn btn-primary btn-sm">
                    Buscar
                  </button>
                  {filtroCodigo && (
                    <button
                      type="button"
                      onClick={() => {
                        setFiltroCodigo('');
                        cargarEjemplares(filtroEstado, '');
                      }}
                      className="btn btn-secondary btn-sm"
                    >
                      Limpiar
                    </button>
                  )}
                </div>
              </div>
            </form>

            {cargando ? (
              <p className="text-muted">Cargando ejemplares...</p>
            ) : ejemplares.length === 0 ? (
              <div className="card-soft">
                <p style={{ margin: 0 }}>No se encontraron ejemplares con ese filtro.</p>
              </div>
            ) : (
              <div className="grid-2">
                {ejemplares.map((ejemplar) => (
                  <EjemplarCard
                    key={ejemplar._id}
                    ejemplar={ejemplar}
                    mostrarLibro={true}
                  >
                    <Link
                      to={`/ejemplares/${ejemplar._id}/editar`}
                      className="btn btn-secondary btn-sm"
                    >
                      Editar
                    </Link>

                    {ejemplar.estado !== 'retirado' && (
                      <button
                        type="button"
                        onClick={() => handleRetirarEjemplar(ejemplar)}
                        className="btn btn-outline btn-sm"
                      >
                        Retirar
                      </button>
                    )}

                    {ejemplar.estado !== 'en_lectura' && (
                      <button
                        type="button"
                        onClick={() => handleEliminarEjemplar(ejemplar)}
                        className="btn btn-danger btn-sm"
                      >
                        Eliminar
                      </button>
                    )}
                  </EjemplarCard>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

export default AdminPanel;
