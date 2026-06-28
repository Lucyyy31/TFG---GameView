import "../styles/header.css";
import { useNavigate } from "react-router-dom";
import logo from "../imagenes/logoTFG-sinFondo.png";

export default function Header({
  showBack = false,
  toggleSidebar,
  isSidebarOpen,
}) {
  const navigate = useNavigate();

  return (
    <header className="app-header">
      {/* LEFT */}
      <div className="header-left">
        <button className="icon-btn" onClick={toggleSidebar}>
          <span className="material-symbols-outlined">
            {isSidebarOpen ? "menu_open" : "menu"}
          </span>
        </button>
        {showBack && (
          <button className="icon-btn" onClick={() => navigate(-1)}>
            <span className="material-symbols-outlined">arrow_back</span>
          </button>
        )}
        <img src={logo} alt="logo" className="logo" />
        <span className="logo-text">GAMEVIEW FOOTBALL</span>
      </div>

      {/* RIGHT */}
      <div className="header-right">
        {/* SEARCH 
        <div className="search-box">
          <span className="material-symbols-outlined search-icon">search</span>

          <input
            type="text"
            placeholder="Buscar jugadas, vídeos..."
            className="search-input"
          />
        </div>
        */}
        {/* HELP */}
        <button className="icon-btn">
          <span
            className="material-symbols-outlined"
            onClick={() => navigate("/guia")}
          >
            help
          </span>
        </button>

        {/* PROFILE */}
        <div className="icon-btn">
          <span
            className="material-symbols-outlined"
            onClick={() => navigate("/perfil")}
          >
            person
          </span>
        </div>
      </div>
    </header>
  );
}
