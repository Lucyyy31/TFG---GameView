import "../styles/bibliotecaVideos.css";
import { useNavigate } from "react-router-dom";
import { useEffect, useState, useCallback, useMemo } from "react";

export default function VideosLibrary() {
  const navigate = useNavigate();
  const usuario = JSON.parse(localStorage.getItem("usuario"));

  const [videos, setVideos] = useState([]);

  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");

  const [order, setOrder] = useState("recent");

  const loadVideos = useCallback(async () => {
    const idUsuario = usuario?.id_usuario;
    if (!idUsuario) return;

    try {
      setLoading(true);

      const res = await fetch(`/api/videos/${usuario.id_usuario}`);
      const data = await res.json();

      setVideos(data);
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

  const filtered = videos.filter((video) => {
    const text = search.toLowerCase();

    const tags = Array.isArray(video.tags) ? video.tags : [];

    return (
      video.nombre_archivo?.toLowerCase().includes(text) ||
      tags.some((tag) => tag.toLowerCase().includes(text))
    );
  });

  const orderedVideos = useMemo(() => {
    const sorted = [...filtered];

    switch (order) {
      case "recent":
        return sorted.sort((a, b) => b.id_video - a.id_video);

      case "old":
        return sorted.sort((a, b) => a.id_video - b.id_video);

      case "duration":
        return sorted.sort((a, b) => (b.duracion || 0) - (a.duracion || 0));

      default:
        return sorted;
    }
  }, [filtered, order]);
  console.log(videos);

  return (
    <div className="videos-page">
      <main className="videos-main tactical">
        {/* HEADER SECTION */}
        <section className="videos-header">
          <div>
            <h2 className="videos-title">Biblioteca de Vídeos</h2>
            <p className="videos-subtitle">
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
            <select
              className="select-filter"
              value={order}
              onChange={(e) => setOrder(e.target.value)}
            >
              <option value="recent">Más recientes</option>
              <option value="old">Más antiguos</option>
              <option value="duration">Mayor duración</option>
            </select>

            <button className="filter-btn">
              <span className="material-symbols-outlined">filter_list</span>
            </button>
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
                      <div className="thumb-placeholder">⚽</div>
                    )}

                    {video.estado_procesamiento === "procesando" && (
                      <div className="processing-overlay">
                        <div className="spinner" />
                        <span>IA Procesando</span>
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
                      <span className="material-symbols-outlined">
                        more_vert
                      </span>
                    </div>

                    <div className="card-meta">
                      <span className="material-symbols-outlined">
                        calendar_today
                      </span>
                      <span>{video.fecha_subida}</span>
                    </div>

                    <div className="card-footer">
                      <span className={`status ${video.estado_procesamiento}`}>
                        {video.estado_procesamiento}
                      </span>
                      <div className="card-meta">
                        <span>{video.fps} FPS</span>
                      </div>

                      {video.estado_procesamiento === "completado" && (
                        <button
                          className="tactics-btn"
                          onClick={() =>
                            navigate(`/reproductor/${video.id_video}`)
                          }
                        >
                          Ver Táctica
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
