import { useState, useEffect } from "react";
import "../styles/reproductorJugadas.css";
import { useNavigate, useParams } from "react-router-dom";
import { useRef } from "react";
import TacticalField from "../componentes/campo2D.jsx";
import Heatmap from "../componentes/Heatmap";
import RedPases from "../componentes/RedPases";

export default function VideoPlayer() {
  const [view, setView] = useState("real");
  const [heatmapOpen, setHeatmapOpen] = useState(false);
  const [networkOpen, setNetworkOpen] = useState(false);
  const [heatmapFilter, setHeatmapFilter] = useState("all");
  const [networkFilter, setNetworkFilter] = useState("all");
  const navigate = useNavigate();
  const { idVideo } = useParams();
  const [video, setVideo] = useState(null);
  const videoRef = useRef(null);
  const [currentTime, setCurrentTime] = useState(0);
  useEffect(() => {
    fetch("/api/video/" + idVideo)
      .then((r) => r.json())
      .then((data) => {
        console.log(data.video);
        setVideo(data.video);
      });
  }, [idVideo]);

  const [frame, setFrame] = useState(0);

  function formatTime(seconds) {
    const h = Math.floor(seconds / 3600);

    const m = Math.floor((seconds % 3600) / 60);

    const s = Math.floor(seconds % 60);

    return [h, m, s]

      .map((v) => v.toString().padStart(2, "0"))

      .join(":");
  }

  const handleTime = () => {
    if (!videoRef.current) return;

    const currentFrame = Math.floor(videoRef.current.currentTime * video.fps);

    setFrame(currentFrame);
    setCurrentTime(videoRef.current.currentTime);
  };

  if (!video) {
    return <div>Cargando...</div>;
  }
  const buildExportPayload = async () => {
    return {
      mode: "video",
      video: {
        nombre: video.nombre_archivo,
        ruta: "/" + video.ruta_video_procesado,
        filename: video.nombre_archivo.replace(/\.[^/.]+$/, ""),
        fps: video.fps,
        duracion: video.duracion,
      },
    };
  };

  const source = video.ruta_video_procesado;
  console.log("Video:", video);
  console.log("Source:", source);
  return (
    <div className="va">
      {/* MAIN */}
      <main className="va__main">
        <div className="va__content">
          {/* VIDEO AREA */}
          <section className="va__video">
            <div className="va__videoContainer">
              {view === "real" ? (
                <video
                  ref={videoRef}
                  src={"/" + source}
                  controls
                  autoPlay
                  muted
                  className="va__videoPlayer"
                  onTimeUpdate={handleTime}
                  onError={(e) => console.log(e.currentTarget.error)}
                />
              ) : (
                <div className="va__tacticalView">
                  <TacticalField
                    idVideo={idVideo}
                    currentTime={currentTime}
                    fps={video.fps}
                  />
                </div>
              )}
            </div>
          </section>
          <section className="va__analysis">
            {/* HEATMAP */}
            <div className="va__miniCard">
              <div className="va__miniHeader">
                <span>Heatmap</span>
                <button onClick={() => setHeatmapOpen(true)}>⤢</button>
              </div>

              <div className="va__miniBox">
                <Heatmap
                  idVideo={idVideo}
                  filter={heatmapFilter}
                  setFilter={setHeatmapFilter}
                />
              </div>
            </div>

            {/* PASS NETWORK */}
            <div className="va__miniCard">
              <div className="va__miniHeader">
                <span>Pass Network</span>
                <button onClick={() => setNetworkOpen(true)}>⤢</button>
              </div>

              <div className="va__miniBox">
                <RedPases
                  idVideo={idVideo}
                  filter={networkFilter}
                  setFilter={setNetworkFilter}
                />
              </div>
            </div>
          </section>
        </div>

        {/* RIGHT PANEL */}
        <aside className="va__panel">
          {/* VIEW SWITCH */}
          <div className="va__card">
            <p className="va__label">View</p>

            <div className="va__switch">
              <button
                className={view === "real" ? "active" : ""}
                onClick={() => setView("real")}
              >
                Video Real
              </button>

              <button
                className={view === "2d" ? "active" : ""}
                onClick={() => setView("2d")}
              >
                2D Tactical
              </button>
            </div>
          </div>

          {/* FRAME */}
          <div className="va__card">
            <p className="va__label">Información</p>
            <h3>{video.nombre_archivo}</h3>

            <p className="va__infoRow">
              <span className="material-symbols-outlined">movie</span>
              {view === "real" ? "Vídeo procesado" : "Vista táctica 2D"}
            </p>

            <p className="va__infoRow">
              <span className="material-symbols-outlined">schedule</span>
              {formatTime(currentTime)}
            </p>

            <p className="va__infoRow">
              <span className="material-symbols-outlined">movie_info</span>
              Frame {frame}
            </p>

            <p>
              <strong>FPS:</strong> {video.fps}
            </p>

            <p>
              <strong>Duración:</strong> {formatTime(video.duracion)}
            </p>
          </div>

          {/* METRICS BUTTON */}
          <button
            className="va__metricsBtn"
            onClick={() => navigate(`/panelMetricasVideo/${idVideo}`)}
          >
            Acceder a Panel de Métricas
          </button>
          <button
            className="save-btn secondary"
            onClick={async () => {
              console.log("video antes de exportar:", video);

              navigate("/exportarResultados", {
                state: await buildExportPayload(),
              });
            }}
          >
            <span className="material-symbols-outlined">download</span>
            Exportar video
          </button>
        </aside>
      </main>

      {/* HEATMAP MODAL */}
      {heatmapOpen && (
        <div className="va__modal" onClick={() => setHeatmapOpen(false)}>
          <div
            className="va__modalContent"
            onClick={(e) => e.stopPropagation()}
          >
            <h2>Heatmap - Expanded View</h2>

            <div className="va__big">
              <Heatmap
                idVideo={idVideo}
                filter={heatmapFilter}
                setFilter={setHeatmapFilter}
              />
            </div>
          </div>
        </div>
      )}

      {/* NETWORK MODAL */}
      {networkOpen && (
        <div className="va__modal" onClick={() => setNetworkOpen(false)}>
          <div
            className="va__modalContent"
            onClick={(e) => e.stopPropagation()}
          >
            <h2>Pass Network - Expanded View</h2>

            <div className="va__big">
              <RedPases
                idVideo={idVideo}
                filter={networkFilter}
                setFilter={setNetworkFilter}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
