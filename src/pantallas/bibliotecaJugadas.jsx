import "../styles/bibliotecaJugadas.css";
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Popup from "../componentes/Popup";

export default function BibliotecaJugadas() {
  const [jugadas, setJugadas] = useState([]);
  const [selectedJugada, setSelectedJugada] = useState(null);
  const [previewData, setPreviewData] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [jugadaToDelete, setJugadaToDelete] = useState(null);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [setDeleteSuccess] = useState(false);
  const [showInfo, setShowInfo] = useState(false);

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const jugadaInicial = searchParams.get("idJugada");
  const [showSortMenu, setShowSortMenu] = useState(false);
  const [sortBy, setSortBy] = useState("recent");
  const sortLabels = {
    playersAsc: "Menos jugadores",
    playersDesc: "Más jugadores",
    elementsAsc: "Menos elementos",
    elementsDesc: "Más elementos",
    name: "Nombre A-Z",
  };
  useEffect(() => {
    const fetchData = async () => {
      const user = JSON.parse(localStorage.getItem("usuario"));

      const res = await fetch(`/api/jugadas/${user.id_usuario}`);

      if (!res.ok) {
        throw new Error("Error cargando jugadas");
      }

      const data = await res.json();

      setJugadas(data);
    };

    fetchData();
  }, []);
  const handleSelect = async (id) => {
    const res = await fetch(`/api/jugadas/detalle/${id}`);
    if (!res.ok) throw new Error("Error cargando jugada");
    const data = await res.json();
    console.log(data);

    // parse lines si vienen como JSON string
    const parsed = {
      ...data,
      elementos: data.elementos || [],
      lines: (data.elementos || []).filter((e) => e.tipo === "line"),
      arrows: (data.elementos || []).filter((e) => e.tipo === "arrow"),
    };

    setPreviewData({
      ...parsed,
      lines: parsed.elementos.filter((e) => e.tipo === "line"),
      arrows: parsed.elementos.filter((e) => e.tipo === "arrow"),
    });
    setSelectedJugada(id);
    setTimeout(() => {
      document.querySelector(".preview")?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }, 100);
    setTimeout(() => {
      document.querySelector(`[data-id="${id}"]`)?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }, 300);
  };
  const filteredJugadas = jugadas
    .filter((e) => {
      if (filterType === "all") return true;
      return e.tipo === filterType;
    })
    .filter((e) =>
      `${e.nombre} ${e.tipo}`.toLowerCase().includes(search.toLowerCase()),
    )
    .sort((a, b) => {
      switch (sortBy) {
        case "name":
          return a.nombre.localeCompare(b.nombre);

        case "playersAsc":
          return (a.num_jugadores || 0) - (b.num_jugadores || 0);

        case "playersDesc":
          return (b.num_jugadores || 0) - (a.num_jugadores || 0);

        case "elementsAsc":
          return (a.num_elementos || 0) - (b.num_elementos || 0);

        case "elementsDesc":
          return (b.num_elementos || 0) - (a.num_elementos || 0);

        default:
          return 0;
      }
    });
  useEffect(() => {
    if (jugadaInicial && jugadas.length > 0) {
      handleSelect(Number(jugadaInicial));
    }
  }, [jugadas, jugadaInicial]);

  const handleEdit = () => {
    if (!selectedJugada) return;

    navigate(`/editorJugadas/${selectedJugada}`);
  };

  const numJugadores =
    previewData?.elementos.filter((e) => e.tipo === "player").length || 0;

  return (
    <div className="biblioteca-root">
      <div className="header">
        <div className="Subtitle">
          <h2>Biblioteca de jugadas</h2>
          <span className="subtitle">Jugadas guardadas</span>
        </div>
      </div>
      <div className="content">
        {/* LEFT */}
        <section className="list">
          <div className="list-header">
            <h3>Jugadas guardadas ({filteredJugadas.length})</h3>
            <div className="filter-menu">
              <button
                className="icon-btn"
                onClick={() => setShowSortMenu(!showSortMenu)}
              >
                <span className="material-symbols-outlined">filter_list</span>
              </button>

              {showSortMenu && (
                <div className="sort-dropdown">
                  <div className="sort-group-title">Jugadores</div>

                  <button
                    onClick={() => {
                      setSortBy("playersAsc");
                      setShowSortMenu(false);
                    }}
                  >
                    <span className="material-symbols-outlined">groups</span>
                    Menos jugadores
                  </button>

                  <button
                    onClick={() => {
                      setSortBy("playersDesc");
                      setShowSortMenu(false);
                    }}
                  >
                    <span className="material-symbols-outlined">groups</span>
                    Más jugadores
                  </button>

                  <div className="sort-divider"></div>

                  <div className="sort-group-title">Elementos</div>

                  <button
                    onClick={() => {
                      setSortBy("elementsAsc");
                      setShowSortMenu(false);
                    }}
                  >
                    <span className="material-symbols-outlined">category</span>
                    Menos elementos
                  </button>

                  <button
                    onClick={() => {
                      setSortBy("elementsDesc");
                      setShowSortMenu(false);
                    }}
                  >
                    <span className="material-symbols-outlined">category</span>
                    Más elementos
                  </button>

                  <div className="sort-divider"></div>

                  <div className="sort-group-title">Nombre</div>

                  <button
                    onClick={() => {
                      setSortBy("name");
                      setShowSortMenu(false);
                    }}
                  >
                    <span className="material-symbols-outlined">
                      sort_by_alpha
                    </span>
                    A-Z
                  </button>
                </div>
              )}
            </div>
          </div>
          <div className="search-box">
            <span className="material-symbols-outlined search-icon">
              search
            </span>

            <input
              className="search-input"
              placeholder="Buscar jugada..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="filters">
            {["all", "Ataque", "Defensa", "Transición", "ABP"].map((type) => (
              <button
                key={type}
                className={`filter-chip ${filterType === type ? "active" : ""}`}
                onClick={() => setFilterType(type)}
              >
                {type === "all" ? "Todos" : type}
              </button>
            ))}
          </div>
          <div className="current-sort">
            <span>Ordenando por:</span>
            <strong>{sortLabels[sortBy]}</strong>
          </div>
          <div className="exercise-list">
            {filteredJugadas.map((ej) => (
              <div
                data-id={ej.id_jugada}
                key={ej.id_jugada}
                className={`exercise-card ${
                  selectedJugada === ej.id_jugada ? "active" : ""
                }`}
                onClick={() => handleSelect(ej.id_jugada)}
              >
                <div className="exercise-top">
                  <div>
                    <span className="tag">{ej.tipo}</span>
                    <h4>{ej.nombre}</h4>
                  </div>
                </div>

                <div className="exercise-meta">
                  <span>
                    <span className="material-symbols-outlined">extension</span>{" "}
                    {ej.num_elementos} elementos
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* RIGHT */}
        <section className="preview">
          <div className="preview-header">
            {!previewData ? (
              <div>
                <h3>Previsualización táctica</h3>
                <p>Selecciona una jugada</p>
              </div>
            ) : (
              <>
                <div className="preview-title">
                  <h2>{previewData.nombre}</h2>

                  <span className="tag">{previewData.tipo}</span>
                </div>

                <div className="exercise-info">
                  <div className="info-card-biblioteca">
                    <span className="material-symbols-outlined">groups</span>

                    <div>
                      <small>Jugadores</small>
                      <strong>{numJugadores}</strong>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>

          {!previewData && (
            <div className="empty-preview">
              <span className="material-symbols-outlined empty-icon">
                sports_soccer
              </span>

              <h3>Ninguna jugada seleccionada</h3>

              <p>Selecciona una jugada de la biblioteca para visualizarla</p>
            </div>
          )}
          {previewData && (
            <div className="pitch">
              <div className="pitch-midline" />

              <div className="pitch-center-circle" />

              <div className="pitch-box-big-left" />
              <div className="pitch-box-small-left" />
              <div className="pitch-goal-left" />

              <div className="pitch-box-big-right" />
              <div className="pitch-box-small-right" />
              <div className="pitch-goal-right" />

              {/* JUGADORES Y MATERIALES */}
              {previewData?.elementos.map((el) => {
                if (el.tipo === "player") {
                  return (
                    <div
                      key={el.id_elemento}
                      className={`player ${el.equipo}`}
                      style={{
                        left: `${el.x}%`,
                        top: `${el.y}%`,
                      }}
                    >
                      {el.sub_tipo}
                    </div>
                  );
                }

                return null;
              })}

              {/* LÍNEAS */}
              <svg className="drawing-layer" viewBox="0 0 100 100">
                {previewData.elementos
                  .filter((l) => l.tipo === "line")
                  .map((line) => (
                    <polyline
                      key={line.id_elemento}
                      points={(Array.isArray(line.path)
                        ? line.path
                        : JSON.parse(line.path || "[]")
                      )
                        .map((p) => `${p.x},${p.y}`)
                        .join(" ")}
                      fill="none"
                      stroke={line.color || "black"}
                      strokeWidth={line.stroke_width || 1}
                    />
                  ))}
              </svg>

              {/* FLECHAS */}
              <svg className="drawing-layer" viewBox="0 0 100 100">
                {previewData.elementos
                  .filter((l) => l.tipo === "arrow")
                  .map((line) => (
                    <line
                      key={line.id_elemento}
                      x1={line.x}
                      y1={line.y}
                      x2={line.x2}
                      y2={line.y2}
                      stroke={line.color}
                      strokeWidth={line.stroke_width || 1}
                    />
                  ))}
              </svg>
            </div>
          )}

          <div className="bottom-bar">
            <div className="buttons">
              <button
                className="secondary"
                onClick={handleEdit}
                disabled={!selectedJugada}
              >
                <span className="material-symbols-outlined">edit</span>
                Editar
              </button>
              <button
                onClick={() => {
                  setJugadaToDelete(selectedJugada);
                  setConfirmDelete(true);
                }}
                disabled={!selectedJugada}
              >
                <span className="material-symbols-outlined">delete</span>
                Eliminar
              </button>
              <button
                className="secondary"
                onClick={() =>
                  navigate(`/panelMetricasJugada/${selectedJugada}`)
                }
                disabled={!selectedJugada}
              >
                <span className="material-symbols-outlined">analytics</span>
                Métricas
              </button>
              <button
                className="primary"
                onClick={() => setShowInfo(true)}
                disabled={!selectedJugada}
              >
                <span className="material-symbols-outlined">info</span>
                Más información
              </button>
            </div>
          </div>
        </section>
      </div>
      <Popup
        open={confirmDelete}
        title="Eliminar jugada"
        message="¿Seguro que quieres eliminar esta jugada?"
        type="error"
        icon="warning"
        buttonText="Eliminar"
        onClose={async () => {
          const res = await fetch(`/api/jugadas/${jugadaToDelete}`, {
            method: "DELETE",
          });

          if (!res.ok) return;

          setJugadas((prev) =>
            prev.filter((e) => e.id_jugada !== jugadaToDelete),
          );

          if (selectedJugada === jugadaToDelete) {
            setSelectedJugada(null);
            setPreviewData(null);
          }

          setJugadaToDelete(null);
          setConfirmDelete(false);
          setDeleteSuccess(true);
        }}
      >
        <button
          className="popup-btn secondary"
          onClick={() => {
            setConfirmDelete(false);
            setJugadaToDelete(null);
          }}
        >
          Cancelar
        </button>
      </Popup>
      <Popup
        open={showInfo}
        title={previewData?.nombre}
        icon="description"
        type="info"
        buttonText="Cerrar"
        onClose={() => setShowInfo(false)}
        size="large"
      >
        <div className="exercise-details">
          <div className="detail-item">
            <h4>Tipo</h4>
            <p>{previewData?.tipo || "No definido"}</p>
          </div>

          <div className="detail-item">
            <h4>Descripción</h4>
            <p>{previewData?.descripcion || "Sin descripción"}</p>
          </div>
        </div>
      </Popup>
    </div>
  );
}
