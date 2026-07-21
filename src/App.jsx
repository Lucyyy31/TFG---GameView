import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";
import { useState } from "react";

import Login from "./pantallas/login.jsx";
import Dashboard from "./pantallas/dashboard.jsx";
import SubirVideo from "./pantallas/subirVideo.jsx";
import EditorJugadas from "./pantallas/editorJugadas.jsx";
import RecuperarPassword from "./pantallas/recuperarPassword.jsx";
import Registro from "./pantallas/registro.jsx";
import Perfil from "./pantallas/perfil.jsx";
import Guia from "./pantallas/guia.jsx";
import EvaluacionJugada from "./pantallas/evaluacionJugada.jsx";
import Formaciones from "./pantallas/formaciones.jsx";
import CrearFormacion from "./pantallas/crearFormacion.jsx";
import Entrenamientos from "./pantallas/entrenamientos.jsx";
import BibliotecaEjercicios from "./pantallas/bibliotecaEjercicios.jsx";
import BibliotecaJugadas from "./pantallas/bibliotecaJugadas.jsx";
import ExportarResultados from "./pantallas/exportarResultados.jsx";
import RecommendationModal from "./pantallas/recomendacionModal.jsx";
import VideosLibrary from "./pantallas/bibliotecaVideos.jsx";
import VideoPlayer from "./pantallas/reproductorJugadas.jsx";
import Header from "./componentes/header.jsx";
import Sidebar from "./componentes/sidebar.jsx";
import TacticalMetricsPanel from "./pantallas/panelMetricasVideo.jsx";
import PanelMetricasJugada from "./pantallas/panelMetricasJugada.jsx";

function AppRoutes() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const location = useLocation();

  // ❌ pantallas SIN layout
  const hideLayout = ["/login", "/registro", "/recuperarPassword"].includes(
    location.pathname,
  );

  // ✅ pantallas CON botón back en header
  const showBackPages =
    location.pathname.startsWith("/crearFormacion") ||
    location.pathname.startsWith("/entrenamientos") ||
    location.pathname.startsWith("/reproductor") ||
    location.pathname.startsWith("/panelMetricasVideo") ||
    location.pathname.startsWith("/panelMetricasJugada") ||
    [
      "/bibliotecaEjercicios",
      "/bibliotecaJugadas",
      "/guia",
      "/exportarResultados",
      "/subirVideo",
      "/panelMetricasVideo",
      "/panelMetricasJugada",
    ].includes(location.pathname);

  const toggleSidebar = () => {
    setIsSidebarOpen((prev) => !prev);
  };

  return (
    <>
      {!hideLayout && (
        <Header
          toggleSidebar={toggleSidebar}
          isSidebarOpen={isSidebarOpen}
          showBack={showBackPages}
        />
      )}

      <div
        className={`app-container ${
          isSidebarOpen ? "sidebar-open" : "sidebar-closed"
        }`}
      >
        {!hideLayout && <Sidebar isOpen={isSidebarOpen} />}

        <div className="app-content">
          <Routes>
            <Route path="/" element={<Navigate to="/login" />} />

            {/* AUTH (sin layout) */}
            <Route path="/login" element={<Login />} />
            <Route path="/registro" element={<Registro />} />
            <Route path="/recuperarPassword" element={<RecuperarPassword />} />

            {/* APP */}
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/bibliotecaVideos" element={<VideosLibrary />} />
            <Route path="/reproductorJugadas" element={<VideoPlayer />} />

            <Route path="/perfil" element={<Perfil />} />
            <Route path="/subirVideo" element={<SubirVideo />} />
            <Route
              path="/editorJugadas/:idJugada?"
              element={<EditorJugadas />}
            />
            <Route path="/guia" element={<Guia />} />
            <Route
              path="/panelMetricasVideo"
              element={<TacticalMetricsPanel />}
            />

            <Route path="/evaluacion" element={<EvaluacionJugada />} />
            <Route path="/formaciones" element={<Formaciones />} />
            <Route path="/crearFormacion" element={<CrearFormacion />} />
            <Route path="/crearFormacion/:id?" element={<CrearFormacion />} />

            <Route path="/entrenamientos" element={<Entrenamientos />} />
            <Route path="/entrenamientos/:id?" element={<Entrenamientos />} />
            <Route
              path="/bibliotecaEjercicios"
              element={<BibliotecaEjercicios />}
            />
            <Route path="/bibliotecaJugadas" element={<BibliotecaJugadas />} />

            <Route
              path="/exportarResultados"
              element={<ExportarResultados />}
            />

            <Route
              path="/recomendacionModal"
              element={<RecommendationModal />}
            />
            <Route path="/reproductor/:idVideo" element={<VideoPlayer />} />
            <Route
              path="/panelMetricasVideo/:idVideo"
              element={<TacticalMetricsPanel />}
            />
            <Route
              path="/panelMetricasJugada/:idJugada"
              element={<PanelMetricasJugada />}
            />
          </Routes>
        </div>
      </div>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
