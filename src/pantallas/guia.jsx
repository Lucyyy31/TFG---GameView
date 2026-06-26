import "../styles/guia.css";
import Header from "../componentes/header";
import Sidebar from "../componentes/sidebar";
import imagenInicial from "../imagenes/imagen-inicial.png";
import imagenDiseñoJugadas from "../imagenes/diseño-jugadas.jpg";
import imagenDeteccionJugadores from "../imagenes/deteccion-jugadores.png";
import imagenEvaluacion from "../imagenes/evaluacion.jpg";
import imagenEntrenamiento from "../imagenes/entrenamientos.jpg";

export default function Guia() {
  return (
    <div className="guia-root">
      <Header showBack />

      <div className="layout">
        <Sidebar />

        <main className="guia-main">
          {/* HERO */}
          <section className="hero-visual">
            <div className="hero-text">
              <span className="badge">GAMEVIEW FOOTBALL</span>

              <h1>Plataforma de análisis táctico</h1>

              <p>
                Sistema de visión por computador para analizar jugadas de EA
                Sports FC 24, reconstruir el juego en 2D y optimizar decisiones
                tácticas.
              </p>

              <div className="hero-tags">
                <span>Tracking YOLOv8</span>
                <span>Entrenamientos</span>
                <span>Formaciones</span>
                <span>Recomendaciones</span>
                <span>Evaluaciones</span>
              </div>
            </div>

            <div className="hero-image">
              <img src={imagenInicial} alt="Imagen inicials" />
            </div>
          </section>

          {/* GRID */}
          <section className="grid-visual">
            <Card
              img={imagenDeteccionJugadores}
              title="Análisis de vídeo automático"
              text="Tracking automático de jugadores y balón gracias a YOLOv8"
            />

            <Card
              img="https://upload.wikimedia.org/wikipedia/commons/6/6e/Football_pitch_metric.svg"
              title="Visualización 2D"
              text="Reconstrucción táctica del campo con posiciones reales."
            />

            <Card
              img={imagenDiseñoJugadas}
              title="Edición táctica"
              text="Diseña jugadas y modifica posicionamientos manualmente."
            />

            <Card
              img="https://upload.wikimedia.org/wikipedia/commons/3/3f/Soccer_Field_Formation_4-3-3.svg"
              title="Recomendación de formaciones"
              text="4-3-3, 4-4-2, 3-5-2 según contexto táctico."
            />

            <Card
              img={imagenEvaluacion}
              title="Evaluación táctica"
              text="Clasificación automática ofensiva / defensiva, además de obtención de valores como superficie recorrida"
            />

            <Card
              img="https://images.unsplash.com/photo-1522778119026-d647f0596c20"
              title="Exportación de resultados"
              text="PDF táctico, imágenes 2D y vídeo de jugadas."
            />
          </section>

          {/* FINAL */}
          <section className="final-banner">
            <div>
              <h2>Entrenamiento táctico inteligente</h2>
              <p>
                Simulación de ejercicios con feedback automático, evaluación de
                decisiones y análisis de rendimiento.
              </p>
            </div>

            <img src={imagenEntrenamiento} alt="football training" />
          </section>
        </main>
      </div>
    </div>
  );
}

function Card({ img, title, text }) {
  return (
    <div className="visual-card">
      <img src={img} alt={title} />
      <div className="card-overlay">
        <h3>{title}</h3>
        <p>{text}</p>
      </div>
    </div>
  );
}
