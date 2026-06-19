import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import { AuthProvider } from './context/AuthContext'
import PrivateRoute from './components/PrivateRoute/PrivateRoute'
import Navbar from './components/Navbar/Navbar'
import Footer from './components/Footer/Footer'

// Public pages
import Home from './pages/Home/Home'
import Nosotros from './pages/Nosotros/Nosotros'
import Servicios from './pages/Servicios/Servicios'
import Equipo from './pages/Equipo/Equipo'
import PerfilEspecialista from './pages/PerfilEspecialista/PerfilEspecialista'
import Login from './pages/Login/Login'
import Registro from './pages/Registro/Registro'

// Paciente pages
import MisSesiones from './pages/MisSesiones/MisSesiones'
import Agendar from './pages/Agendar/Agendar'
import MiPerfil from './pages/MiPerfil/MiPerfil'

// Especialista pages
import MiAgenda from './pages/MiAgenda/MiAgenda'
import MisPacientes from './pages/MisPacientes/MisPacientes'
import Dashboard from './pages/Dashboard/Dashboard'
import MiPerfilEspecialista from './pages/MiPerfilEspecialista/MiPerfilEspecialista'

// Admin pages
import AdminPanel from './pages/AdminPanel/AdminPanel'
import AdminUsuarios from './pages/AdminUsuarios/AdminUsuarios'
import AdminEspecialistas from './pages/AdminEspecialistas/AdminEspecialistas'
import AdminServicios from './pages/AdminServicios/AdminServicios'
import AdminSesiones from './pages/AdminSesiones/AdminSesiones'
import AdminVincularServicios from './pages/AdminVincularServicios/AdminVincularServicios'
import ScrollToTop from './components/ScrollToTop/ScrollToTop'

function Layout({ children }) {
  return (
    <>
      <Navbar />
      {children}
      <Footer />
    </>
  )
}

function PublicLayout({ children }) {
  return <Layout>{children}</Layout>
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          {/* Auth pages — no navbar/footer */}
          <Route path="/login" element={<Login />} />
          <Route path="/registro" element={<Registro />} />

          {/* Public pages */}
          <Route path="/" element={<PublicLayout><Home /></PublicLayout>} />
          <Route path="/nosotros" element={<PublicLayout><Nosotros /></PublicLayout>} />
          <Route path="/servicios" element={<PublicLayout><Servicios /></PublicLayout>} />
          <Route path="/equipo" element={<PublicLayout><Equipo /></PublicLayout>} />
          <Route path="/equipo/:id" element={<PublicLayout><PerfilEspecialista /></PublicLayout>} />

          {/* Paciente routes */}
          <Route
            path="/agendar"
            element={
              <PrivateRoute roles={['PACIENTE']}>
                <PublicLayout><Agendar /></PublicLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/mis-sesiones"
            element={
              <PrivateRoute roles={['PACIENTE']}>
                <PublicLayout><MisSesiones /></PublicLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/mi-perfil"
            element={
              <PrivateRoute roles={['PACIENTE', 'ESPECIALISTA', 'ADMIN']}>
                <PublicLayout><MiPerfil /></PublicLayout>
              </PrivateRoute>
            }
          />

          {/* Especialista routes */}
          <Route
            path="/agenda"
            element={
              <PrivateRoute roles={['ESPECIALISTA']}>
                <PublicLayout><MiAgenda /></PublicLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/mis-pacientes"
            element={
              <PrivateRoute roles={['ESPECIALISTA']}>
                <PublicLayout><MisPacientes /></PublicLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <PrivateRoute roles={['ESPECIALISTA', 'ADMIN']}>
                <PublicLayout><Dashboard /></PublicLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/mi-perfil-especialista"
            element={
              <PrivateRoute roles={['ESPECIALISTA']}>
                <PublicLayout><MiPerfilEspecialista /></PublicLayout>
              </PrivateRoute>
            }
          />

          {/* Admin routes */}
          <Route
            path="/admin"
            element={
              <PrivateRoute roles={['ADMIN']}>
                <PublicLayout><AdminPanel /></PublicLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/usuarios"
            element={
              <PrivateRoute roles={['ADMIN']}>
                <PublicLayout><AdminUsuarios /></PublicLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/especialistas"
            element={
              <PrivateRoute roles={['ADMIN']}>
                <PublicLayout><AdminEspecialistas /></PublicLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/servicios"
            element={
              <PrivateRoute roles={['ADMIN']}>
                <PublicLayout><AdminServicios /></PublicLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/sesiones"
            element={
              <PrivateRoute roles={['ADMIN']}>
                <PublicLayout><AdminSesiones /></PublicLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/vincular-servicios"
            element={
              <PrivateRoute roles={['ADMIN']}>
                <PublicLayout><AdminVincularServicios /></PublicLayout>
              </PrivateRoute>
            }
          />

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>

        <ToastContainer
          position="top-right"
          autoClose={4000}
          hideProgressBar={false}
          closeOnClick
          pauseOnHover
          draggable
          theme="light"
        />
      </BrowserRouter>
    </AuthProvider>
  )
}
