import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import AlertMessage from '../components/AlertMessage.jsx';
import mascota from '../assets/mascota.png';

function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  const mensajeRegistro = location.state?.mensaje || '';
  const destino = location.state?.from?.pathname || '/perfil';

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Completá tu email y tu contraseña para ingresar.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setError('Ingresá un formato de email válido.');
      return;
    }

    try {
      setCargando(true);
      await login(email.trim(), password);
      navigate(destino, { replace: true });
    } catch (err) {
      setError(err.message || 'No se pudo iniciar sesión.');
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
          <h1>Iniciar sesión</h1>
          <p className="text-muted">
            Ingresá para ver ejemplares disponibles, registrar hallazgos y liberar libros.
          </p>
        </div>

        <AlertMessage tipo="success" mensaje={mensajeRegistro} />
        <AlertMessage tipo="error" mensaje={error} />

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="login-email" className="form-label">
              Email
            </label>
            <input
              id="login-email"
              type="email"
              className="form-input"
              placeholder="tu@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="login-password" className="form-label">
              Contraseña
            </label>
            <input
              id="login-password"
              type="password"
              className="form-input"
              placeholder="Ingresá tu contraseña"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%' }}
            disabled={cargando}
          >
            {cargando ? 'Ingresando...' : 'Iniciar sesión'}
          </button>
        </form>

        <p className="auth-footer">
          ¿Todavía no tenés cuenta? <Link to="/register">Registrate acá</Link>
        </p>
      </div>
    </section>
  );
}

export default Login;
