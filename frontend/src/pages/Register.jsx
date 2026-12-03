import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { registrarUsuario } from '../service/api.js';
import AlertMessage from '../components/AlertMessage.jsx';
import mascota from '../assets/mascota.png';

function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    nombre: '',
    email: '',
    ciudad: '',
    password: '',
    confirmPassword: ''
  });
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function validarFormulario() {
    if (form.nombre.trim().length < 2) {
      return 'El nombre debe tener al menos 2 caracteres.';
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.email.trim())) {
      return 'Ingresá un formato de email válido.';
    }

    if (form.ciudad.trim().length < 2) {
      return 'La ciudad debe tener al menos 2 caracteres.';
    }

    if (form.password.length < 6) {
      return 'La contraseña debe tener al menos 6 caracteres.';
    }

    if (form.password !== form.confirmPassword) {
      return 'Las contraseñas no coinciden.';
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

    try {
      setCargando(true);
      await registrarUsuario({
        nombre: form.nombre.trim(),
        email: form.email.trim(),
        ciudad: form.ciudad.trim(),
        password: form.password
      });

      navigate('/login', {
        state: {
          mensaje: '¡Cuenta creada con éxito! Ya podés iniciar sesión.'
        }
      });
    } catch (err) {
      setError(err.message || 'No se pudo completar el registro.');
    } finally {
      setCargando(false);
    }
  }

  return (
    <section className="container auth-wrapper">
      <div className="auth-card">
        <div className="auth-header">
          <img
            src={mascota}
            alt="Mascota de LibroViajero"
            className="auth-mascota"
          />
          <h1>Crear cuenta</h1>
          <p className="text-muted">
            Sumate a LibroViajero y empezá a encontrar y liberar libros físicos.
          </p>
        </div>

        <AlertMessage tipo="error" mensaje={error} />

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="reg-nombre" className="form-label">
              Nombre y apellido
            </label>
            <input
              id="reg-nombre"
              name="nombre"
              type="text"
              className="form-input"
              placeholder="Ej: Florencia Bravo"
              value={form.nombre}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="reg-email" className="form-label">
              Email
            </label>
            <input
              id="reg-email"
              name="email"
              type="email"
              className="form-input"
              placeholder="tu@email.com"
              value={form.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="reg-ciudad" className="form-label">
              Ciudad
            </label>
            <input
              id="reg-ciudad"
              name="ciudad"
              type="text"
              className="form-input"
              placeholder="Ej: Buenos Aires"
              value={form.ciudad}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="reg-password" className="form-label">
              Contraseña
            </label>
            <input
              id="reg-password"
              name="password"
              type="password"
              className="form-input"
              placeholder="Mínimo 6 caracteres"
              value={form.password}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="reg-confirm" className="form-label">
              Confirmar contraseña
            </label>
            <input
              id="reg-confirm"
              name="confirmPassword"
              type="password"
              className="form-input"
              placeholder="Repetí tu contraseña"
              value={form.confirmPassword}
              onChange={handleChange}
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%' }}
            disabled={cargando}
          >
            {cargando ? 'Creando cuenta...' : 'Registrarme'}
          </button>
        </form>

        <p className="auth-footer">
          ¿Ya tenés cuenta? <Link to="/login">Iniciá sesión acá</Link>
        </p>
      </div>
    </section>
  );
}

export default Register;
