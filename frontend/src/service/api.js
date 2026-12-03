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
