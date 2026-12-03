import { Link } from 'react-router-dom';
import mascota from '../assets/mascota.png';

function NotFound() {
  return (
    <section className="container">
      <div className="estado-centrado">
        <img
          src={mascota}
          alt="Mascota de LibroViajero"
          className="estado-mascota"
        />
        <span className="section-eyebrow">Error 404</span>
        <h1>Página no encontrada</h1>
        <p className="text-muted">
          Parece que esta historia siguió viaje por otro camino.
        </p>
        <Link to="/" className="btn btn-primary">
          Volver al inicio
        </Link>
      </div>
    </section>
  );
}

export default NotFound;
