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
  const [framesData, setFramesData] = useState({});
  const [videoWidth, setVideoWidth] = useState(0);
  const [totalFrames, setTotalFrames] = useState(0);
  const [videoHeight, setVideoHeight] = useState(0);
  const [fps, setFps] = useState(25);
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [speedOpen, setSpeedOpen] = useState(false);

  useEffect(() => {
    async function load() {
      const videoRes = await fetch("/api/video/" + idVideo);
      const videoData = await videoRes.json();

      setVideo(videoData.video);

      const framesRes = await fetch(`/api/video/${idVideo}/frames`);
      const framesData = await framesRes.json();
      console.log("Frames recibidos:", framesData);

      setFramesData(framesData.frames);
      setTotalFrames(framesData.totalFrames);

      setVideoWidth(framesData.width);
      setVideoHeight(framesData.height);
      console.log("Width:", framesData.width, "Height:", framesData.height);
      setFps(framesData.fps);
    }

    load();
  }, [idVideo, setTotalFrames]);
  useEffect(() => {
    const closeMenu = () => {
      setSpeedOpen(false);
    };

    document.addEventListener("click", closeMenu);

    return () => {
      document.removeEventListener("click", closeMenu);
    };
  }, []);

  const [frame, setFrame] = useState(0);

  function formatTime(seconds) {
    const h = Math.floor(seconds / 3600);

    const m = Math.floor((seconds % 3600) / 60);

    const s = Math.floor(seconds % 60);

    return [h, m, s]

      .map((v) => v.toString().padStart(2, "0"))

      .join(":");
  }

  const [frameProgress, setFrameProgress] = useState(0);

  const handleTime = () => {
    if (!videoRef.current) return;

    const exactFrame = videoRef.current.currentTime * fps;

    setFrame(Math.floor(exactFrame));

    setFrameProgress(exactFrame - Math.floor(exactFrame));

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

  function togglePlay() {
    if (!videoRef.current) return;

    if (videoRef.current.paused) {
      videoRef.current.play();
      setPlaying(true);
    } else {
      videoRef.current.pause();
      setPlaying(false);
    }
  }

  function skip(seconds) {
    if (!videoRef.current) return;

    videoRef.current.currentTime += seconds;
  }

  const changeSpeed = (speed) => {
    if (!videoRef.current) return;

    videoRef.current.playbackRate = speed;
    setPlaybackRate(speed);
    setSpeedOpen(false);
  };

  function fullscreen() {
    const container = document.querySelector(".va__videoContainer");

    if (container.requestFullscreen) {
      container.requestFullscreen();
    }
  }

  return (
    <div className="va">
      {/* MAIN */}
      <main className="va__main">
        <div className="va__content">
          {/* VIDEO AREA */}
          <section className="va__video">
            <div className="va__videoContainer">
              <div className="va__videoArea">
                <video
                  ref={videoRef}
                  src={"/" + source}
                  autoPlay
                  muted
                  className={
                    view === "real" ? "va__videoPlayer" : "va__videoHidden"
                  }
                  onTimeUpdate={handleTime}
                />

                {view === "2d" && (
                  <div className="va__tacticalOverlay">
                    <TacticalField
                      currentFrame={frame}
                      frameProgress={frameProgress}
                      framesData={framesData}
                      width={videoWidth}
                      height={videoHeight}
                    />
                  </div>
                )}
              </div>
            </div>
            <div className="va__controlsBar">
              <button onClick={() => skip(-10)}>
                <span className="material-symbols-outlined">replay_10</span>
              </button>

              <button onClick={togglePlay}>
                <span className="material-symbols-outlined">
                  {playing ? "pause" : "play_arrow"}
                </span>
              </button>

              <button onClick={() => skip(10)}>
                <span className="material-symbols-outlined">forward_10</span>
              </button>

              <span>{formatTime(currentTime)}</span>

              <input
                className="va__slider"
                type="range"
                min={0}
                max={video?.duracion || 0}
                step={0.01}
                value={currentTime}
                onChange={(e) => {
                  videoRef.current.currentTime = Number(e.target.value);
                }}
              />

              <span>{formatTime(video?.duracion || 0)}</span>

              <div className="speedControl">
                <button
                  className="controlBtn"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSpeedOpen(!speedOpen);
                  }}
                >
                  <span className="material-symbols-outlined">speed</span>
                </button>

                {speedOpen && (
                  <div className="speedMenu">
                    {[0.25, 0.5, 0.75, 1, 1.25, 1.5, 2].map((speed) => (
                      <button
                        key={speed}
                        className={
                          playbackRate === speed ? "selectedSpeed" : ""
                        }
                        onClick={() => changeSpeed(speed)}
                      >
                        {speed}x
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <button onClick={fullscreen}>
                <span className="material-symbols-outlined">fullscreen</span>
              </button>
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
            <p className="va__label">Modo</p>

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
