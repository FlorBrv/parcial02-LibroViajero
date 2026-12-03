import { Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import RoleRoute from './components/RoleRoute.jsx';
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import AccesoDenegado from './pages/AccesoDenegado.jsx';
import NotFound from './pages/NotFound.jsx';
import './App.css';

function VistaPendiente({ titulo, etapa }) {
  return (
    <section className="container">
      <div className="estado-centrado">
        <span className="section-eyebrow">Próxima etapa ({etapa})</span>
        <h1>{titulo}</h1>
        <p className="text-muted">
          Ruta protegida y configurada correctamente. Construiremos esta vista en la{' '}
          {etapa}.
        </p>
      </div>
    </section>
  );
}

function App() {
  return (
    <>
      <Navbar />
      <main className="main-content">
        <Routes>
          {/* Rutas públicas */}
          <Route path="/" element={<Home />} />
          <Route
            path="/catalogo"
            element={<VistaPendiente titulo="Catálogo de libros" etapa="Etapa 5" />}
          />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/acceso-denegado" element={<AccesoDenegado />} />

          {/* Rutas privadas para usuarios autenticados */}
          <Route element={<ProtectedRoute />}>
            <Route
              path="/perfil"
              element={<VistaPendiente titulo="Mi perfil" etapa="Etapa 6" />}
            />
            <Route
              path="/mis-ejemplares"
              element={<VistaPendiente titulo="Mis ejemplares" etapa="Etapa 6" />}
            />
            <Route
              path="/mis-lecturas"
              element={<VistaPendiente titulo="Mis lecturas" etapa="Etapa 6" />}
            />
            <Route
              path="/hallazgo"
              element={<VistaPendiente titulo="Encontré un libro" etapa="Etapa 6" />}
            />

            {/* Rutas privadas solo para administradores */}
            <Route element={<RoleRoute rolesPermitidos={['admin']} />}>
              <Route
                path="/admin"
                element={
                  <VistaPendiente titulo="Panel de administración" etapa="Etapa 7" />
                }
              />
            </Route>
          </Route>

          {/* Ruta 404 */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}

export default App;
