import { Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import RoleRoute from './components/RoleRoute.jsx';
import Home from './pages/Home.jsx';
import Catalogo from './pages/Catalogo.jsx';
import LibroDetalle from './pages/LibroDetalle.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Perfil from './pages/Perfil.jsx';
import MisEjemplares from './pages/MisEjemplares.jsx';
import EjemplarForm from './pages/EjemplarForm.jsx';
import RegistrarHallazgo from './pages/RegistrarHallazgo.jsx';
import MisLecturas from './pages/MisLecturas.jsx';
import AdminPanel from './pages/AdminPanel.jsx';
import AccesoDenegado from './pages/AccesoDenegado.jsx';
import NotFound from './pages/NotFound.jsx';
import './App.css';

function App() {
  return (
    <>
      <Navbar />
      <main className="main-content">
        <Routes>
          {/* Rutas públicas */}
          <Route path="/" element={<Home />} />
          <Route path="/catalogo" element={<Catalogo />} />
          <Route path="/libros/:id" element={<LibroDetalle />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/acceso-denegado" element={<AccesoDenegado />} />

          {/* Rutas privadas para usuarios autenticados */}
          <Route element={<ProtectedRoute />}>
            <Route path="/perfil" element={<Perfil />} />
            <Route path="/mis-ejemplares" element={<MisEjemplares />} />
            <Route path="/ejemplares/nuevo" element={<EjemplarForm />} />
            <Route path="/ejemplares/:id/editar" element={<EjemplarForm />} />
            <Route path="/hallazgo" element={<RegistrarHallazgo />} />
            <Route path="/mis-lecturas" element={<MisLecturas />} />

            {/* Rutas privadas solo para administradores */}
            <Route element={<RoleRoute rolesPermitidos={['admin']} />}>
              <Route path="/admin" element={<AdminPanel />} />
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
