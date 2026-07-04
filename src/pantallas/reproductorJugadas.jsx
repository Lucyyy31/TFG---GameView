import { useState, useEffect } from "react";
import "../styles/reproductorJugadas.css";
import { useNavigate, useParams } from "react-router-dom";
import { useRef } from "react";

export default function VideoPlayer() {
  const [view, setView] = useState("real");
  const [heatmapOpen, setHeatmapOpen] = useState(false);
  const [networkOpen, setNetworkOpen] = useState(false);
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

  const source =
    view === "real" ? video.ruta_video_procesado : video.ruta_video_2d;
  console.log("Video:", video);
  console.log("Source:", source);
  return (
    <div className="va">
      {/* MAIN */}
      <main className="va__main">
        {/* OVERLAY */}
        {/* VIDEO AREA */}
        <section className="va__video">
          <video
            ref={videoRef}
            src={"/" + source}
            controls
            autoPlay
            muted
            className="va__videoPlayer"
            style={{ width: "100%" }}
            onTimeUpdate={handleTime}
            onLoadedMetadata={() => console.log("Metadata cargada")}
            onCanPlay={() => console.log("Puede reproducirse")}
            onPlay={() => console.log("Play")}
            onError={(e) => {
              console.log("ERROR");
              console.log(e.currentTarget.error);
            }}
          />

          {/* PLAYER CONTROLS */}
          <div className="va__controls">
            <div className="va__timeline">
              <div
                className="va__progress"
                style={{
                  width: `${(currentTime / video.duracion) * 100}%`,
                }}
              />
            </div>

            <span className="va__time">
              {formatTime(currentTime)}

              {" / "}

              {formatTime(video.duracion)}
            </span>
          </div>
        </section>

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

            <p>🎬 {view === "real" ? "Vídeo procesado" : "Vista táctica 2D"}</p>

            <p>⏱ {formatTime(currentTime)}</p>

            <p>🎞 Frame {frame}</p>

            <p>
              <strong>FPS:</strong> {video.fps}
            </p>

            <p>
              <strong>Duración:</strong> {formatTime(video.duracion)}
            </p>
          </div>

          {/* HEATMAP */}
          <div className="va__miniCard">
            <div className="va__miniHeader">
              <span>Heatmap</span>
              <button onClick={() => setHeatmapOpen(true)}>⤢</button>
            </div>

            <div className="va__miniBox heatmap" />
          </div>

          {/* PASS NETWORK */}
          <div className="va__miniCard">
            <div className="va__miniHeader">
              <span>Pass Network</span>
              <button onClick={() => setNetworkOpen(true)}>⤢</button>
            </div>

            <div className="va__miniBox network" />
          </div>

          {/* METRICS BUTTON */}
          <button
            className="va__metricsBtn"
            onClick={() => navigate(`/panelMetricasVideo/${idVideo}`)}
          >
            Acceder a Panel de Métricas
          </button>
        </aside>
      </main>

      {/* HEATMAP MODAL */}
      {heatmapOpen && (
        <div className="va__modal" onClick={() => setHeatmapOpen(false)}>
          <div className="va__modalContent">
            <h2>Heatmap - Expanded View</h2>
            <div className="va__big heatmap" />
          </div>
        </div>
      )}

      {/* NETWORK MODAL */}
      {networkOpen && (
        <div className="va__modal" onClick={() => setNetworkOpen(false)}>
          <div className="va__modalContent">
            <h2>Pass Network - Expanded View</h2>
            <div className="va__big network" />
          </div>
        </div>
      )}
    </div>
  );
}
