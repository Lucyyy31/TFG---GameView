import "../styles/editorJugadas.css";
import SportsBoardEditor from "../componentes/campoEntrenamiento";
import { useNavigate } from "react-router-dom";

function EditorJugadas() {
  const navigate = useNavigate();

  return (
    <div className="playEditor">
      <h1>Creación de jugadas</h1>

      {/* Toolbar */}
      <div className="playToolbar">
        {/* mismas herramientas que ejercicios */}
      </div>

      <div className="playToolbarTop">
        <button
          className="btn-outline"
          onClick={() => navigate("/bibliotecaJugadas")}
        >
          <span className="material-symbols-outlined">folder_open</span>
          Abrir biblioteca de jugadas
        </button>
      </div>

      <div className="playContent">
        {/* Campo */}
        <section className="playPitch">
          <SportsBoardEditor />
        </section>

        {/* Panel derecho */}
        <aside className="playSidebar">
          <div className="playCard">
            <h3>Información</h3>

            <div className="playForm">
              <label>Nombre</label>

              <input />

              <label>Tipo</label>

              <select>
                <option>Ataque organizado</option>

                <option>Contraataque</option>

                <option>Presión alta</option>

                <option>Salida de balón</option>

                <option>Balón parado</option>
              </select>

              <label>Descripción</label>

              <textarea />
            </div>
          </div>

          <div className="playCard">
            {/* selector de equipos */}

            {/* posiciones */}
          </div>

          <button className="btn-primary">Guardar jugada</button>
        </aside>
      </div>
    </div>
  );
}

export default EditorJugadas;
