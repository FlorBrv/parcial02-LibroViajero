import { Link } from 'react-router-dom';
import mascota from '../assets/mascota.png';

function AccesoDenegado() {
  return (
    <section className="container">
      <div className="estado-centrado">
        <img
          src={mascota}
          alt="Mascota de LibroViajero"
          className="estado-mascota"
        />
        <span className="section-eyebrow">Error 403</span>
        <h1>Acceso denegado</h1>
        <p className="text-muted">
          No tenés los permisos necesarios para entrar a esta sección.
        </p>
        <Link to="/" className="btn btn-primary">
          Volver al inicio
        </Link>
      </div>
    </section>
  );
}

export default AccesoDenegado;
