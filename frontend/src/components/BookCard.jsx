import { Link } from 'react-router-dom';

function BookCard({ libro }) {
  return (
    <article className="libro-card">
      <div>
        <span className="badge badge-genero">{libro.genero}</span>
        <h3 className="libro-card-titulo" style={{ marginTop: '10px' }}>
          {libro.titulo}
        </h3>
        <p className="libro-card-autor">{libro.autor}</p>
        <p className="libro-card-descripcion">{libro.descripcion}</p>
      </div>

      <div className="libro-card-footer">
        <Link to={`/libros/${libro._id}`}>Ver detalle &gt;</Link>
      </div>
    </article>
  );
}

export default BookCard;
