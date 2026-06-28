import { NavLink } from "react-router-dom";
import "../styles/sidebar.css";

function Sidebar({ isOpen }) {
  console.log("SIDEBAR CLASS:", isOpen ? "open" : "closed");
  return (
    <aside className={`sidebar ${isOpen ? "open" : "closed"}`}>
      <div className="sidebar-user">
        <p>MENÚ</p>
      </div>

      <nav className="sidebar-nav">
        <NavLink to="/dashboard" className="nav-item">
          <span className="material-symbols-outlined">home</span>
          Pantalla de inicio
        </NavLink>

        <NavLink to="/bibliotecaVideos" className="nav-item">
          <span className="material-symbols-outlined">upload_file</span>
          Subir vídeo
        </NavLink>

        <NavLink to="/editorJugadas" className="nav-item">
          <span className="material-symbols-outlined">tactic</span>
          Editor de jugadas
        </NavLink>

        <NavLink to="/formaciones" className="nav-item">
          <span className="material-symbols-outlined">groups</span>
          Formaciones
        </NavLink>

        <NavLink to="/entrenamientos" className="nav-item">
          <span className="material-symbols-outlined">fitness_center</span>
          Entrenamientos
        </NavLink>
      </nav>
    </aside>
  );
}

export default Sidebar;
