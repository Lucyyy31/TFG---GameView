import "../styles/editorJugadas.css";
import { useNavigate } from "react-router-dom";
import Header from "../componentes/header";

function EditorJugadas() {
  const navigate = useNavigate();
  return (
    <div className="editor-container">
      <Header showBack />
      <div className="layout">
        {/* SIDEBAR */}
        <aside className="sidebar">
          <section>
            <h3>Formaciones</h3>
            <div className="grid">
              {["4-3-3", "4-4-2", "3-5-2", "4-2-3-1"].map((f) => (
                <button key={f} className="formation-btn">
                  {f}
                </button>
              ))}
            </div>
          </section>

          <section>
            <h3>Mis Jugadores</h3>
            <div className="players">
              {["POR", "DEF", "CEN", "DEL"].map((p) => (
                <div key={p} className="player green">
                  {p}
                </div>
              ))}
            </div>
          </section>

          <section>
            <h3>Rivales</h3>
            <div className="players">
              {["POR", "DEF", "CEN", "DEL"].map((p) => (
                <div key={p} className="player gray">
                  {p}
                </div>
              ))}
            </div>
          </section>

          <button
            className="new-btn"
            onClick={() => navigate("/crearFormacion")}
          >
            + New Formation
          </button>
        </aside>

        {/* MAIN FIELD */}
        <main className="pitch">
          {/* TOOLS */}
          <div className="tools">
            <button className="tool active">✏️</button>
            <button className="tool">📐</button>
            <button className="tool">🎨</button>
            <button className="tool">↩️</button>
            <button className="tool">↪️</button>
          </div>

          {/* FIELD */}
          <div className="field">
            <div className="line center-line" />
            <div className="circle" />

            <div className="player-field cen">CEN</div>
            <div className="player-field del">DEL</div>
            <div className="player-field def">DEF</div>
          </div>
        </main>
      </div>

      {/* BOTTOM BAR */}
      <footer className="bottombar">
        <div className="controls">
          <button>⏪</button>
          <button className="play">▶</button>
          <button>⏩</button>

          <div className="timeline">
            <div className="bar" />
            <div className="time">
              <span>01:42</span>
              <span>05:00</span>
            </div>
          </div>
        </div>

        <div className="actions">
          <button className="outline" onClick={() => navigate("/evaluacion")}>
            Ver Evaluación
          </button>
          <button>Save</button>
          <button className="primary">Export</button>
        </div>
      </footer>
    </div>
  );
}

export default EditorJugadas;
