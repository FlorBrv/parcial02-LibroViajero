const ETIQUETAS_ESTADO = {
  disponible: { texto: 'Disponible', clase: 'badge-disponible' },
  en_lectura: { texto: 'En lectura', clase: 'badge-en-lectura' },
  retirado: { texto: 'Retirado', clase: 'badge-retirado' }
};

function formatearUbicacion(ubicacion) {
  if (!ubicacion) {
    return 'Sin ubicación registrada';
  }

  if (typeof ubicacion === 'string') {
    return ubicacion;
  }

  const partes = [
    ubicacion.nombreLugar,
    ubicacion.direccion,
    ubicacion.localidad,
    ubicacion.provincia
  ].filter(Boolean);

  return partes.join(' · ');
}

function EjemplarCard({ ejemplar, mostrarLibro = false, children }) {
  const estadoInfo = ETIQUETAS_ESTADO[ejemplar.estado] || {
    texto: ejemplar.estado || 'Sin estado',
    clase: 'badge-retirado'
  };

  const esHistorica = ejemplar.ubicacionEsHistorica || ejemplar.estado === 'en_lectura';
  const referencia =
    typeof ejemplar.ubicacion === 'object' ? ejemplar.ubicacion?.referencia : '';

  return (
    <article className="ejemplar-card">
      <div className="ejemplar-card-top">
        <span className={`badge ${estadoInfo.clase}`}>{estadoInfo.texto}</span>
        {ejemplar.codigo && (
          <span className="ejemplar-codigo-pill" title="Código único del ejemplar">
            Código: {ejemplar.codigo}
          </span>
        )}
      </div>

      {mostrarLibro && ejemplar.libro && (
        <div className="ejemplar-libro-info">
          <h3 style={{ marginBottom: '2px' }}>{ejemplar.libro.titulo}</h3>
          <p className="text-muted" style={{ marginBottom: 0 }}>
            {ejemplar.libro.autor} · {ejemplar.libro.genero}
          </p>
        </div>
      )}

      <div className="ejemplar-detalles">
        <div className="ejemplar-dato">
          <span className="ejemplar-dato-label">
            {esHistorica
              ? 'Última ubicación pública (histórica)'
              : 'Ubicación pública'}
          </span>
          <p className="ejemplar-dato-valor">{formatearUbicacion(ejemplar.ubicacion)}</p>
          {referencia && (
            <p className="form-help" style={{ margin: '2px 0 0' }}>
              Referencia: {referencia}
            </p>
          )}
          {esHistorica && (
            <p className="form-help" style={{ margin: '4px 0 0' }}>
              Este ejemplar está siendo leído actualmente; la ubicación corresponde al
              último lugar donde fue encontrado.
            </p>
          )}
        </div>

        <div className="ejemplar-meta">
          {ejemplar.propietario?.nombre && (
            <p style={{ margin: 0 }}>
              <strong>Propietario original:</strong> {ejemplar.propietario.nombre}
              {ejemplar.propietario.ciudad ? ` (${ejemplar.propietario.ciudad})` : ''}
            </p>
          )}

          {ejemplar.estado === 'en_lectura' && ejemplar.lectorActual?.nombre && (
            <p style={{ margin: 0 }}>
              <strong>Lector actual:</strong> {ejemplar.lectorActual.nombre}
            </p>
          )}
        </div>
      </div>

      {children && <div className="ejemplar-card-actions">{children}</div>}
    </article>
  );
}

export default EjemplarCard;
