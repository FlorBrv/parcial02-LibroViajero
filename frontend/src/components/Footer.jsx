import { Link } from 'react-router-dom';

function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div>
          <p className="footer-brand">LibroViajero</p>
          <p className="footer-text">
            Las buenas historias merecen seguir viajando · Florencia Bravo · Aplicaciones Híbridas (DWN4AV)
          </p>
        </div>

        <nav className="footer-links" aria-label="Enlaces del pie de página">
          <Link to="/">Inicio</Link>
          <Link to="/catalogo">Catálogo</Link>
          <Link to="/login">Iniciar sesión</Link>
          <Link to="/register">Registrarme</Link>
        </nav>
      </div>
    </footer>
  );
}

export default Footer;
