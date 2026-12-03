import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import mascota from '../assets/mascota.png';

function Navbar() {
  const { autenticado, user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="navbar-brand">
          <img
            src={mascota}
            alt="Mascota de LibroViajero"
            className="navbar-brand-icon"
          />
          <span>LibroViajero</span>
        </Link>

        <nav className="navbar-links" aria-label="Navegación principal">
          <NavLink to="/" end className="nav-link">
            Inicio
          </NavLink>
          <NavLink to="/catalogo" className="nav-link">
            Catálogo
          </NavLink>

          {autenticado && (
            <>
              <NavLink to="/hallazgo" className="nav-link">
                Encontré un libro
              </NavLink>
              <NavLink to="/mis-ejemplares" className="nav-link">
                Mis ejemplares
              </NavLink>
              <NavLink to="/mis-lecturas" className="nav-link">
                Mis lecturas
              </NavLink>
              <NavLink to="/perfil" className="nav-link">
                Mi perfil
              </NavLink>
            </>
          )}

          {autenticado && user?.role === 'admin' && (
            <NavLink to="/admin" className="nav-link">
              Admin
            </NavLink>
          )}
        </nav>

        <div className="navbar-actions">
          {!autenticado ? (
            <>
              <Link to="/login" className="btn btn-secondary btn-sm">
                Iniciar sesión
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Registrarme
              </Link>
            </>
          ) : (
            <>
              <span className="navbar-user">
                Hola, {user?.nombre}
                {user?.role === 'admin' ? ' (Admin)' : ''}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="btn btn-outline btn-sm"
              >
                Cerrar sesión
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export default Navbar;
