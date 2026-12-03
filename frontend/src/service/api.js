const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export async function fetchPublico(endpoint, options = {}) {
  const headers = new Headers(options.headers || {});

  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const detalleErrores = Array.isArray(data?.errors) ? `: ${data.errors.join('. ')}` : '';
    throw new Error((data?.message || 'Error al comunicarse con el servidor') + detalleErrores);
  }

  return data;
}

export async function fetchPrivado(endpoint, options = {}) {
  const token = sessionStorage.getItem('token');

  if (!token) {
    throw new Error('No existe una sesión activa');
  }

  const headers = new Headers(options.headers || {});
  headers.set('Authorization', `Bearer ${token}`);

  if (options.body && !(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers
  });

  const data = await response.json().catch(() => null);

  if (response.status === 401) {
    throw new Error(data?.message || 'La sesión es inválida o expiró');
  }

  if (response.status === 403) {
    throw new Error(data?.message || 'No tenés permisos para realizar esta acción');
  }

  if (!response.ok) {
    const detalleErrores = Array.isArray(data?.errors) ? `: ${data.errors.join('. ')}` : '';
    throw new Error((data?.message || 'Error del servidor') + detalleErrores);
  }

  return data;
}

// Autenticación
export async function iniciarSesion(email, password) {
  return await fetchPublico('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password })
  });
}

export async function registrarUsuario({ nombre, email, ciudad, password }) {
  return await fetchPublico('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ nombre, email, ciudad, password })
  });
}

// Catálogo público de libros
export async function obtenerLibros(filtros = {}) {
  const params = new URLSearchParams();
  if (filtros.titulo) params.append('titulo', filtros.titulo);
  if (filtros.autor) params.append('autor', filtros.autor);
  if (filtros.genero) params.append('genero', filtros.genero);

  const query = params.toString();
  const endpoint = query ? `/api/libros?${query}` : '/api/libros';
  return await fetchPublico(endpoint);
}

export async function obtenerLibroPorId(id) {
  return await fetchPublico(`/api/libros/${id}`);
}

export async function obtenerEjemplaresDeLibro(id, estado = '') {
  const query = estado ? `?estado=${encodeURIComponent(estado)}` : '';
  return await fetchPrivado(`/api/libros/${id}/ejemplares${query}`);
}

export async function crearLibro({ titulo, autor, genero, descripcion }) {
  return await fetchPrivado('/api/libros', {
    method: 'POST',
    body: JSON.stringify({ titulo, autor, genero, descripcion })
  });
}

// Perfil del usuario autenticado
export async function obtenerPerfil() {
  return await fetchPrivado('/api/usuarios/me');
}

export async function actualizarPerfil({ nombre, email, ciudad }) {
  return await fetchPrivado('/api/usuarios/me', {
    method: 'PUT',
    body: JSON.stringify({ nombre, email, ciudad })
  });
}

// Ejemplares y circulación (usuario autenticado)
export async function obtenerMisEjemplares() {
  return await fetchPrivado('/api/ejemplares/mios');
}

export async function obtenerMisLecturas() {
  return await fetchPrivado('/api/ejemplares/mis-lecturas');
}

export async function obtenerEjemplarPorId(id) {
  return await fetchPrivado(`/api/ejemplares/${id}`);
}

export async function crearEjemplar({ libro, ubicacion }) {
  return await fetchPrivado('/api/ejemplares', {
    method: 'POST',
    body: JSON.stringify({ libro, ubicacion })
  });
}

export async function actualizarEjemplar(id, { libro, ubicacion }) {
  return await fetchPrivado(`/api/ejemplares/${id}`, {
    method: 'PUT',
    body: JSON.stringify({ libro, ubicacion })
  });
}

export async function eliminarEjemplar(id) {
  return await fetchPrivado(`/api/ejemplares/${id}`, {
    method: 'DELETE'
  });
}

export async function registrarHallazgo(codigo) {
  return await fetchPrivado('/api/ejemplares/hallazgo', {
    method: 'POST',
    body: JSON.stringify({ codigo })
  });
}

export async function liberarEjemplar(id, ubicacion) {
  return await fetchPrivado(`/api/ejemplares/${id}/liberar`, {
    method: 'POST',
    body: JSON.stringify({ ubicacion })
  });
}

export async function retirarEjemplar(id) {
  return await fetchPrivado(`/api/ejemplares/${id}/retirar`, {
    method: 'PATCH'
  });
}

// Administración (solo rol admin)
export async function obtenerUsuarios() {
  return await fetchPrivado('/api/usuarios');
}

export async function actualizarUsuario(id, { nombre, email, ciudad, role }) {
  return await fetchPrivado(`/api/usuarios/${id}`, {
    method: 'PUT',
    body: JSON.stringify({ nombre, email, ciudad, role })
  });
}

export async function eliminarUsuario(id) {
  return await fetchPrivado(`/api/usuarios/${id}`, {
    method: 'DELETE'
  });
}

export async function actualizarLibro(id, { titulo, autor, genero, descripcion }) {
  return await fetchPrivado(`/api/libros/${id}`, {
    method: 'PUT',
    body: JSON.stringify({ titulo, autor, genero, descripcion })
  });
}

export async function eliminarLibro(id) {
  return await fetchPrivado(`/api/libros/${id}`, {
    method: 'DELETE'
  });
}

export async function obtenerTodosLosEjemplares(filtros = {}) {
  const params = new URLSearchParams();
  if (filtros.estado) params.append('estado', filtros.estado);
  if (filtros.codigo) params.append('codigo', filtros.codigo);

  const query = params.toString();
  const endpoint = query ? `/api/ejemplares?${query}` : '/api/ejemplares';
  return await fetchPrivado(endpoint);
}
