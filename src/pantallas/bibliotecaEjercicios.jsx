import "../styles/bibliotecaEjercicios.css";
import Header from "../componentes/header";
import Sidebar from "../componentes/sidebar";

export default function BibliotecaEjercicios() {
  return (
    <div className="biblioteca-root">
      <Header showBack />
      <Sidebar />
      <div className="content">
        {/* LEFT: LISTA */}
        <section className="list">
          <div className="list-header">
            <h3>Ejercicios guardados (24)</h3>
            <button className="icon-btn">
              <span className="material-symbols-outlined">filter_list</span>
            </button>
          </div>

          <div className="exercise-list">
            {/* ACTIVO */}
            <div className="exercise-card active">
              <div className="exercise-top">
                <div>
                  <span className="tag">Rondo dinámico</span>
                  <h4>Transición Def-Atq 4v2</h4>
                </div>
                <span className="date">12 OCT</span>
              </div>

              <div className="exercise-meta">
                <span>⏱ 15 min</span>
                <span>👥 12 jugadores</span>
              </div>
            </div>

            {/* NORMAL */}
            <div className="exercise-card">
              <div className="exercise-top">
                <div>
                  <span className="tag muted">Finalización</span>
                  <h4>Circuito de tiro cruzado</h4>
                </div>
                <span className="date">10 OCT</span>
              </div>
              <div className="exercise-meta">
                <span>⏱ 20 min</span>
                <span>👥 8 jugadores</span>
              </div>
            </div>

            <div className="exercise-card">
              <div className="exercise-top">
                <div>
                  <span className="tag muted">Posesión</span>
                  <h4>Juego de posición</h4>
                </div>
                <span className="date">08 OCT</span>
              </div>
              <div className="exercise-meta">
                <span>⏱ 25 min</span>
                <span>👥 16 jugadores</span>
              </div>
            </div>
          </div>
        </section>

        {/* RIGHT: PREVIEW */}
        <section className="preview">
          <div className="preview-header">
            <div>
              <h3>Previsualización táctica</h3>
              <p>Renderizado en tiempo real</p>
            </div>

            <div className="actions">
              <button>⛶</button>
              <button>⇪</button>
            </div>
          </div>

          <div className="pitch">
            {/* campo */}
            <div className="field">
              <div className="line vertical"></div>
              <div className="circle"></div>

              {/* jugadores */}
              <div className="player a">10</div>
              <div className="player b">8</div>

              <div className="player def d1">D1</div>
              <div className="player def d2">D2</div>

              {/* balón */}
              <div className="ball">⚽</div>
            </div>
          </div>

          <div className="bottom-bar">
            <div className="users">
              <div className="avatar"></div>
              <div className="avatar"></div>
              <div className="avatar more">+5</div>
            </div>

            <div className="buttons">
              <button className="secondary">Editar</button>
              <button className="primary">Cargar ejercicio</button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
