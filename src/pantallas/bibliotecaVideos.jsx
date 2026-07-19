import "../styles/bibliotecaVideos.css";
import { useNavigate } from "react-router-dom";
import { useEffect, useState, useCallback, useMemo } from "react";

export default function VideosLibrary() {
  const navigate = useNavigate();
  const usuario = JSON.parse(localStorage.getItem("usuario"));

  const [videos, setVideos] = useState([]);

  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");

  const [order, setOrder] = useState("");

  const loadVideos = useCallback(async () => {
    const idUsuario = usuario?.id_usuario;
    if (!idUsuario) return;

    try {
      setLoading(true);

      const res = await fetch(`/api/videos/${usuario.id_usuario}`);
      const data = await res.json();

      const parsedVideos = data.map((video) => ({
        ...video,
        tags:
          typeof video.tags === "string"
            ? JSON.parse(video.tags)
            : Array.isArray(video.tags)
              ? video.tags
              : [],
      }));

      setVideos(parsedVideos);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [usuario?.id_usuario]);

  useEffect(() => {
    const idUsuario = usuario?.id_usuario;
    if (!idUsuario) return;
    loadVideos();
  }, [usuario?.id_usuario, loadVideos]);

  useEffect(() => {
    const hasProcessing = videos.some(
      (v) =>
        v.estado_procesamiento === "pendiente" ||
        v.estado_procesamiento === "procesando",
    );

    if (!hasProcessing) return;

    const interval = setInterval(loadVideos, 8000);

    return () => clearInterval(interval);
  }, [videos, loadVideos]);
  const [durationFilter, setDurationFilter] = useState("");
  const filtered = videos
    .filter((video) => {
      const text = search.toLowerCase();

      return (
        video.nombre_archivo?.toLowerCase().includes(text) ||
        video.tags.some((tag) => tag.toLowerCase().includes(text))
      );
    })
    .filter((video) => {
      const d = video.duracion || 0;

      switch (durationFilter) {
        case "short":
          return d < 30;

        case "medium":
          return d >= 30 && d <= 90;

        case "long":
          return d > 90;

        default:
          return true;
      }
    });
  const orderedVideos = useMemo(() => {
    const sorted = [...filtered];

    switch (order) {
      case "recent":
        return sorted.sort((a, b) => b.id_video - a.id_video);

      case "old":
        return sorted.sort((a, b) => a.id_video - b.id_video);

      case "nameAsc":
        return sorted.sort((a, b) =>
          a.nombre_archivo.localeCompare(b.nombre_archivo),
        );

      case "nameDesc":
        return sorted.sort((a, b) =>
          b.nombre_archivo.localeCompare(a.nombre_archivo),
        );

      default:
        return sorted;
    }
  }, [filtered, order]);
  console.log(videos);

  function formatDate(dateString) {
    if (!dateString) return "";

    return dateString.split(" ")[0];
  }
  const statusInfo = {
    completado: {
      text: "Completado",
      icon: "check_circle",
    },
    procesando: {
      text: "Procesando",
      icon: "hourglass_top",
    },
    pendiente: {
      text: "Pendiente",
      icon: "schedule",
    },
  };

  return (
    <div className="videos-page">
      <main className="videos-main tactical">
        {/* HEADER SECTION */}
        <section className="videos-header">
          <div>
            <h2 className="videos-title">Biblioteca de Vídeos</h2>
            <p className="videos-subtitle">
              <span className="material-symbols-outlined icon">
                video_library
              </span>
              Gestiona y analiza tus grabaciones de partidos y sesiones de
              entrenamiento con herramientas tácticas avanzadas.
            </p>
          </div>

          <button
            className="upload-btn"
            onClick={() => navigate("/subirVideo")}
          >
            <span className="material-symbols-outlined">upload</span>
            Subir nuevo vídeo
          </button>
        </section>

        {/* SEARCH + FILTER */}
        <section className="search-bar">
          <div className="search-input-wrapper">
            <span className="material-symbols-outlined search-icon">
              search
            </span>
            <input
              type="text"
              placeholder="Buscar por nombre de partido, equipo o fecha..."
              className="search-input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="filters">
            <div className="select-wrapper">
              <select
                className="select-filter"
                value={order}
                onChange={(e) => setOrder(e.target.value)}
              >
                <option value="" disabled>
                  Ordenar por
                </option>

                <option value="recent">Más recientes</option>
                <option value="old">Más antiguos</option>
                <option value="nameAsc">Nombre (A-Z)</option>
                <option value="nameDesc">Nombre (Z-A)</option>
              </select>
              <span className="material-symbols-outlined select-icon">
                expand_more
              </span>
            </div>
            <div className="select-wrapper">
              <select
                className="select-filter"
                value={durationFilter}
                onChange={(e) => setDurationFilter(e.target.value)}
              >
                <option value="" disabled>
                  Duración
                </option>

                <option value="all">Todas</option>
                <option value="short">&lt; 30 s</option>
                <option value="medium">30 s - 1:30</option>
                <option value="long">&gt; 1:30</option>
              </select>
              <span className="material-symbols-outlined select-icon">
                expand_more
              </span>
            </div>
          </div>
        </section>

        {/* GRID */}
        <section className="videos-grid">
          {loading && <p>Cargando vídeos...</p>}

          {!loading && orderedVideos.length === 0 && (
            <div className="empty-state">
              <h3>No tienes vídeos todavía</h3>
            </div>
          )}

          {!loading &&
            orderedVideos.map((video) => {
              const duration = video.duracion || 0;

              const isProcessing =
                video.estado_procesamiento === "pendiente" ||
                video.estado_procesamiento === "procesando";

              return (
                <div key={video.id_video} className="video-card">
                  <div
                    className={`video-thumb ${isProcessing ? "processing" : ""}`}
                  >
                    <div className="overlay" />
                    {video.miniatura ? (
                      <img
                        className="thumb-img"
                        src={"/" + video.miniatura}
                        alt={video.nombre_archivo}
                      />
                    ) : (
                      <div className="thumb-placeholder">
                        {video.miniatura ? (
                          <img
                            className="thumb-img"
                            src={"/" + video.miniatura}
                            alt={video.nombre_archivo}
                          />
                        ) : (
                          !isProcessing && (
                            <div className="thumb-placeholder">
                              <span className="material-symbols-outlined">
                                video_library
                              </span>
                            </div>
                          )
                        )}
                      </div>
                    )}

                    {video.estado_procesamiento === "procesando" && (
                      <div className="processing-overlay">
                        <div className="spinner" />
                        <span>Generando análisis táctico...</span>
                      </div>
                    )}

                    <span className="duration">
                      {Math.floor(duration / 60)}:
                      {(duration % 60).toString().padStart(2, "0")}
                    </span>
                  </div>

                  <div className="card-body">
                    <div className="card-top">
                      <h3>{video.nombre_archivo}</h3>
                    </div>

                    <div className="card-meta">
                      <span className="material-symbols-outlined">
                        calendar_today
                      </span>

                      <span>{formatDate(video.fecha_subida)}</span>

                      <span className="separator">•</span>

                      <span className="material-symbols-outlined">
                        schedule
                      </span>

                      <span>
                        {Math.floor(duration / 60)}:
                        {(duration % 60).toString().padStart(2, "0")}
                      </span>
                      <div className="card-meta fps-meta">
                        <span className="separator">•</span>
                        <span className="material-symbols-outlined">movie</span>

                        <span>{video.fps} FPS</span>
                      </div>
                    </div>
                    <div className="video-tags">
                      {video.tags.map((tag, index) => (
                        <span key={index} className="video-tag">
                          #{tag}
                        </span>
                      ))}
                    </div>
                    <div className="card-footer">
                      <div className="footer-left">
                        <span
                          className={`status ${video.estado_procesamiento}`}
                        >
                          <span className="material-symbols-outlined">
                            {statusInfo[video.estado_procesamiento]?.icon}
                          </span>

                          {statusInfo[video.estado_procesamiento]?.text}
                        </span>
                      </div>

                      {video.estado_procesamiento === "completado" && (
                        <button
                          className="tactics-btn"
                          onClick={() =>
                            navigate(`/reproductor/${video.id_video}`)
                          }
                        >
                          Ver táctica
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
        </section>
      </main>
    </div>
  );
}
