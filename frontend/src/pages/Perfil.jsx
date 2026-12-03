import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { actualizarPerfil, obtenerPerfil } from '../service/api.js';
import AlertMessage from '../components/AlertMessage.jsx';
import mascota from '../assets/mascota.png';

function Perfil() {
  const [perfil, setPerfil] = useState(null);
  const [form, setForm] = useState({
    nombre: '',
    email: '',
    ciudad: ''
  });
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');

  useEffect(() => {
    async function cargarPerfil() {
      try {
        setError('');
        const respuesta = await obtenerPerfil();
        const datos = respuesta?.data;
        if (datos) {
          setPerfil(datos);
          setForm({
            nombre: datos.nombre || '',
            email: datos.email || '',
            ciudad: datos.ciudad || ''
          });
        }
      } catch (err) {
        setError(err.message || 'No pudimos cargar tu perfil.');
      } finally {
        setCargando(false);
      }
    }

    cargarPerfil();
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setMensaje('');

    if (form.nombre.trim().length < 2) {
      setError('El nombre debe tener al menos 2 caracteres.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.email.trim())) {
      setError('Ingresá un formato de email válido.');
      return;
    }

    if (form.ciudad.trim().length < 2) {
      setError('La ciudad debe tener al menos 2 caracteres.');
      return;
    }

    try {
      setGuardando(true);
      const respuesta = await actualizarPerfil({
        nombre: form.nombre.trim(),
        email: form.email.trim(),
        ciudad: form.ciudad.trim()
      });

      if (respuesta?.data) {
        setPerfil(respuesta.data);
      }
      setMensaje('Tus datos se actualizaron correctamente.');
    } catch (err) {
      setError(err.message || 'No se pudo actualizar tu perfil.');
    } finally {
      setGuardando(false);
    }
  }

  return (
    <section className="section">
      <div className="container">
        <div className="page-header-row">
          <div>
            <span className="section-eyebrow">Mi cuenta</span>
            <h1>Mi perfil</h1>
            <p className="text-muted">
              Consultá y actualizá tus datos de lector en LibroViajero.
            </p>
          </div>

          <div className="page-header-actions">
            <Link to="/mis-ejemplares" className="btn btn-secondary btn-sm">
              Mis ejemplares
            </Link>
            <Link to="/mis-lecturas" className="btn btn-secondary btn-sm">
              Mis lecturas
            </Link>
            <Link to="/hallazgo" className="btn btn-primary btn-sm">
              Encontré un libro
            </Link>
          </div>
        </div>

        {cargando ? (
          <p className="text-muted">Cargando perfil...</p>
        ) : (
          <div className="grid-2">
            {/* Resumen de cuenta */}
            <article className="card-soft perfil-resumen">
              <img
                src={mascota}
                alt="Mascota de LibroViajero"
                className="perfil-mascota"
              />
              <h2 style={{ marginBottom: '6px' }}>{perfil?.nombre}</h2>
              <p className="text-muted" style={{ marginBottom: '16px' }}>
                {perfil?.email}
              </p>

              <div className="perfil-datos">
                <p style={{ margin: 0 }}>
                  <strong>Ciudad:</strong> {perfil?.ciudad}
                </p>
                <p style={{ margin: 0 }}>
                  <strong>Rol:</strong>{' '}
                  {perfil?.role === 'admin' ? 'Administrador' : 'Lector'}
                </p>
                {perfil?.fechaRegistro && (
                  <p style={{ margin: 0 }}>
                    <strong>Miembro desde:</strong>{' '}
                    {new Date(perfil.fechaRegistro).toLocaleDateString('es-AR')}
                  </p>
                )}
              </div>
            </article>

            {/* Formulario de edición */}
            <article className="card">
              <h2>Editar mis datos</h2>
              <AlertMessage tipo="error" mensaje={error} />
              <AlertMessage tipo="success" mensaje={mensaje} />

              <form onSubmit={handleSubmit} noValidate>
                <div className="form-group">
                  <label htmlFor="perfil-nombre" className="form-label">
                    Nombre y apellido
                  </label>
                  <input
                    id="perfil-nombre"
                    name="nombre"
                    type="text"
                    className="form-input"
                    value={form.nombre}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="perfil-email" className="form-label">
                    Email
                  </label>
                  <input
                    id="perfil-email"
                    name="email"
                    type="email"
                    className="form-input"
                    value={form.email}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="perfil-ciudad" className="form-label">
                    Ciudad
                  </label>
                  <input
                    id="perfil-ciudad"
                    name="ciudad"
                    type="text"
                    className="form-input"
                    value={form.ciudad}
                    onChange={handleChange}
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={guardando}
                >
                  {guardando ? 'Guardando cambios...' : 'Guardar cambios'}
                </button>
              </form>
            </article>
          </div>
        )}
      </div>
    </section>
  );
}

export default Perfil;
