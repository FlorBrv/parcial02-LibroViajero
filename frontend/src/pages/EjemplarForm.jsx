import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  actualizarEjemplar,
  crearEjemplar,
  crearLibro,
  obtenerEjemplarPorId,
  obtenerLibros
} from '../service/api.js';
import UbicacionForm, {
  UBICACION_INICIAL,
  validarUbicacionCliente
} from '../components/UbicacionForm.jsx';
import AlertMessage from '../components/AlertMessage.jsx';

const LIBRO_NUEVO_INICIAL = {
  titulo: '',
  autor: '',
  genero: '',
  descripcion: ''
};

function EjemplarForm() {
  const { id } = useParams();
  const esEdicion = Boolean(id);
  const navigate = useNavigate();

  const [libros, setLibros] = useState([]);
  const [crearLibroNuevo, setCrearLibroNuevo] = useState(false);

  const [libroId, setLibroId] = useState('');
  const [libroNuevo, setLibroNuevo] = useState(LIBRO_NUEVO_INICIAL);
  const [codigo, setCodigo] = useState('');
  const [ubicacion, setUbicacion] = useState(UBICACION_INICIAL);

  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const [ejemplarCreado, setEjemplarCreado] = useState(null);

  useEffect(() => {
    async function cargarDatos() {
      try {
        setCargando(true);
        setError('');

        const respLibros = await obtenerLibros();
        const listaLibros = Array.isArray(respLibros?.data) ? respLibros.data : [];
        setLibros(listaLibros);

        if (esEdicion) {
          const respEjemplar = await obtenerEjemplarPorId(id);
          const ej = respEjemplar?.data;

          if (!ej) {
            setError('No encontramos el ejemplar que querés editar.');
            return;
          }

          setCodigo(ej.codigo || '');
          setLibroId(ej.libro?._id || ej.libro || '');

          if (ej.ubicacion && typeof ej.ubicacion === 'object') {
            setUbicacion({
              provincia: ej.ubicacion.provincia || '',
              localidad: ej.ubicacion.localidad || '',
              nombreLugar: ej.ubicacion.nombreLugar || '',
              direccion: ej.ubicacion.direccion || '',
              referencia: ej.ubicacion.referencia || ''
            });
          }
        }
      } catch (err) {
        setError(err.message || 'No pudimos cargar los datos del formulario.');
      } finally {
        setCargando(false);
      }
    }

    cargarDatos();
  }, [id, esEdicion]);

  function handleLibroNuevoChange(event) {
    const { name, value } = event.target;
    setLibroNuevo((prev) => ({ ...prev, [name]: value }));
  }

  function validarFormulario() {
    if (!esEdicion && crearLibroNuevo) {
      if (libroNuevo.titulo.trim().length < 2) {
        return 'El título del libro debe tener al menos 2 caracteres.';
      }
      if (libroNuevo.autor.trim().length < 2) {
        return 'El autor debe tener al menos 2 caracteres.';
      }
      if (libroNuevo.genero.trim().length < 2) {
        return 'El género debe tener al menos 2 caracteres.';
      }
      if (libroNuevo.descripcion.trim().length < 10) {
        return 'La descripción del libro debe tener al menos 10 caracteres.';
      }
    } else if (!libroId) {
      return 'Seleccioná un libro del catálogo (o elegí crear uno nuevo).';
    }

    const errorUbicacion = validarUbicacionCliente(ubicacion);
    if (errorUbicacion) {
      return errorUbicacion;
    }

    return '';
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    const errorValidacion = validarFormulario();
    if (errorValidacion) {
      setError(errorValidacion);
      return;
    }

    const ubicacionLimpia = {
      provincia: ubicacion.provincia.trim(),
      localidad: ubicacion.localidad.trim(),
      nombreLugar: ubicacion.nombreLugar.trim(),
      direccion: ubicacion.direccion.trim(),
      referencia: ubicacion.referencia.trim()
    };

    try {
      setGuardando(true);

      let libroSeleccionadoId = libroId;

      // Si el usuario eligió cargar un libro nuevo, lo creamos primero vía POST /api/libros
      if (!esEdicion && crearLibroNuevo) {
        const respLibro = await crearLibro({
          titulo: libroNuevo.titulo.trim(),
          autor: libroNuevo.autor.trim(),
          genero: libroNuevo.genero.trim(),
          descripcion: libroNuevo.descripcion.trim()
        });
        libroSeleccionadoId = respLibro?.data?._id;

        if (!libroSeleccionadoId) {
          throw new Error('No pudimos obtener el ID del libro recién creado.');
        }
      }

      if (esEdicion) {
        await actualizarEjemplar(id, {
          libro: libroSeleccionadoId,
          ubicacion: ubicacionLimpia
        });
        navigate('/mis-ejemplares');
      } else {
        const respEjemplar = await crearEjemplar({
          libro: libroSeleccionadoId,
          ubicacion: ubicacionLimpia
        });
        setEjemplarCreado(respEjemplar?.data || null);
      }
    } catch (err) {
      setError(err.message || 'No se pudo guardar el ejemplar.');
    } finally {
      setGuardando(false);
    }
  }

  function handleRegistrarOtro() {
    setEjemplarCreado(null);
    setCrearLibroNuevo(false);
    setLibroId('');
    setLibroNuevo(LIBRO_NUEVO_INICIAL);
    setCodigo('');
    setUbicacion(UBICACION_INICIAL);
    obtenerLibros()
      .then((resp) => setLibros(Array.isArray(resp?.data) ? resp.data : []))
      .catch(() => {});
  }

  if (ejemplarCreado) {
    return (
      <section className="section">
        <div className="container">
          <div className="estado-centrado" style={{ maxWidth: '580px' }}>
            <span className="section-eyebrow">¡Listo para viajar!</span>
            <h1>Ejemplar registrado con éxito</h1>
            <p className="text-muted">
              Anotá este código en la etiqueta física dentro del libro antes de liberarlo
              en el espacio público:
            </p>

            <div className="etiqueta-fisica" style={{ margin: '20px auto' }}>
              <p className="etiqueta-marca">LibroViajero</p>
              <p style={{ marginBottom: '4px', fontWeight: 700 }}>
                {ejemplarCreado.libro?.titulo}
              </p>
              <p className="text-muted" style={{ marginBottom: '8px', fontSize: '0.9rem' }}>
                ¿Me encontraste? Registrá mi hallazgo con este código:
              </p>
              <div className="etiqueta-codigo">{ejemplarCreado.codigo}</div>
              <p className="text-muted" style={{ margin: 0, fontSize: '0.9rem' }}>
                Leeme y dejame viajar.
              </p>
            </div>

            <div className="hero-actions" style={{ justifyContent: 'center' }}>
              <Link to="/mis-ejemplares" className="btn btn-primary">
                Ir a Mis ejemplares
              </Link>
              <button
                type="button"
                onClick={handleRegistrarOtro}
                className="btn btn-secondary"
              >
                Registrar otro ejemplar
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="section">
      <div className="container" style={{ maxWidth: '780px' }}>
        <p style={{ marginBottom: '16px' }}>
          <Link to="/mis-ejemplares">&lt; Volver a Mis ejemplares</Link>
        </p>

        <div className="card">
          <span className="section-eyebrow">
            {esEdicion ? 'Edición de ejemplar' : 'Nuevo ejemplar físico'}
          </span>
          <h1>{esEdicion ? 'Editar ejemplar' : 'Registrar ejemplar'}</h1>
          <p className="text-muted" style={{ marginBottom: '24px' }}>
            {esEdicion
              ? 'Actualizá la obra asociada o la ubicación pública donde se encuentra tu ejemplar.'
              : 'Elegí un libro existente del catálogo o cargá uno nuevo en el mismo paso y definí en qué espacio público lo vas a liberar. El sistema generará automáticamente un código único aleatorio.'}
          </p>

          <AlertMessage tipo="error" mensaje={error} />

          {cargando ? (
            <p className="text-muted">Cargando formulario...</p>
          ) : (
            <form onSubmit={handleSubmit} noValidate>
              {/* Selección de libro existente o creación integrada */}
              {!esEdicion && (
                <div className="toggle-libro-row">
                  <button
                    type="button"
                    onClick={() => setCrearLibroNuevo(false)}
                    className={`btn btn-sm ${
                      !crearLibroNuevo ? 'btn-primary' : 'btn-secondary'
                    }`}
                  >
                    Elegir libro del catálogo
                  </button>
                  <button
                    type="button"
                    onClick={() => setCrearLibroNuevo(true)}
                    className={`btn btn-sm ${
                      crearLibroNuevo ? 'btn-primary' : 'btn-secondary'
                    }`}
                  >
                    + Cargar un libro nuevo
                  </button>
                </div>
              )}

              {!esEdicion && crearLibroNuevo ? (
                <fieldset className="ubicacion-fieldset" style={{ marginBottom: '20px' }}>
                  <legend className="ubicacion-legend">Datos del nuevo libro</legend>
                  <div className="grid-2">
                    <div className="form-group">
                      <label htmlFor="libro-titulo" className="form-label">
                        Título *
                      </label>
                      <input
                        id="libro-titulo"
                        name="titulo"
                        type="text"
                        className="form-input"
                        placeholder="Ej: El Principito"
                        value={libroNuevo.titulo}
                        onChange={handleLibroNuevoChange}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="libro-autor" className="form-label">
                        Autor *
                      </label>
                      <input
                        id="libro-autor"
                        name="autor"
                        type="text"
                        className="form-input"
                        placeholder="Ej: Antoine de Saint-Exupéry"
                        value={libroNuevo.autor}
                        onChange={handleLibroNuevoChange}
                        required
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label htmlFor="libro-genero" className="form-label">
                      Género *
                    </label>
                    <input
                      id="libro-genero"
                      name="genero"
                      type="text"
                      className="form-input"
                      placeholder="Ej: Novela, Ficción, Ensayo..."
                      value={libroNuevo.genero}
                      onChange={handleLibroNuevoChange}
                      required
                    />
                  </div>

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label htmlFor="libro-descripcion" className="form-label">
                      Descripción *
                    </label>
                    <textarea
                      id="libro-descripcion"
                      name="descripcion"
                      className="form-textarea"
                      placeholder="Contá brevemente de qué trata la obra (mínimo 10 caracteres)"
                      value={libroNuevo.descripcion}
                      onChange={handleLibroNuevoChange}
                      required
                    />
                  </div>
                </fieldset>
              ) : (
                <div className="form-group">
                  <label htmlFor="ejemplar-libro" className="form-label">
                    Libro del catálogo *
                  </label>
                  <select
                    id="ejemplar-libro"
                    className="form-select"
                    value={libroId}
                    onChange={(e) => setLibroId(e.target.value)}
                    required
                  >
                    <option value="">-- Seleccioná un libro --</option>
                    {libros.map((libro) => (
                      <option key={libro._id} value={libro._id}>
                        {libro.titulo} — {libro.autor}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {esEdicion ? (
                <div className="form-group">
                  <span className="form-label">Código único asignado (inmutable)</span>
                  <div>
                    <span className="ejemplar-codigo-pill">{codigo}</span>
                  </div>
                </div>
              ) : (
                <div className="alert alert-info">
                  El código único de la etiqueta física (formato{' '}
                  <strong>LV-XXXXXXXX</strong>) se generará automáticamente al registrar
                  el ejemplar.
                </div>
              )}

              <UbicacionForm
                ubicacion={ubicacion}
                onChange={setUbicacion}
                prefijoId="ejemplar-ub"
              />

              <div className="filtros-actions" style={{ marginTop: '24px' }}>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={guardando}
                >
                  {guardando
                    ? 'Guardando...'
                    : esEdicion
                      ? 'Guardar cambios'
                      : 'Registrar ejemplar'}
                </button>
                <Link to="/mis-ejemplares" className="btn btn-secondary">
                  Cancelar
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

export default EjemplarForm;
