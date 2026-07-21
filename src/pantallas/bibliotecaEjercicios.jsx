import "../styles/bibliotecaEjercicios.css";
import { useEffect, useState, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Popup from "../componentes/Popup";
import html2canvas from "html2canvas";

export default function BibliotecaEjercicios() {
  const [ejercicios, setEjercicios] = useState([]);
  const [selectedEjercicio, setSelectedEjercicio] = useState(null);
  const [previewData, setPreviewData] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [exerciseToDelete, setExerciseToDelete] = useState(null);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [setDeleteSuccess] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const fieldRef = useRef(null);

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const ejercicioInicial = searchParams.get("idEjercicio");
  const [showSortMenu, setShowSortMenu] = useState(false);
  const [sortBy, setSortBy] = useState("recent");
  const sortLabels = {
    recent: "Más recientes",
    oldest: "Más antiguos",
    durationAsc: "Duración (menor a mayor)",
    durationDesc: "Duración (mayor a menor)",
    playersAsc: "Menos jugadores",
    playersDesc: "Más jugadores",
    materialsAsc: "Menos materiales",
    materialsDesc: "Más materiales",
    name: "Nombre (A-Z)",
    elementsAsc: "Menos elementos",
    elementsDesc: "Más elementos",
  };

  useEffect(() => {
    const fetchData = async () => {
      const user = JSON.parse(localStorage.getItem("usuario"));

      const res = await fetch(`/api/ejercicios/${user.id_usuario}`);

      if (!res.ok) {
        throw new Error("Error cargando ejercicios");
      }

      const data = await res.json();

      setEjercicios(data);
    };

    fetchData();
  }, []);
  const handleSelect = async (id) => {
    const res = await fetch(`/api/ejercicios/detalle/${id}`);
    if (!res.ok) throw new Error("Error cargando ejercicios");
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
    setSelectedEjercicio(id);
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
  const filteredEjercicios = ejercicios
    .filter((e) => {
      if (filterType === "all") return true;
      return e.tipo === filterType;
    })
    .filter((e) =>
      `${e.nombre} ${e.tipo}`.toLowerCase().includes(search.toLowerCase()),
    )
    .sort((a, b) => {
      switch (sortBy) {
        case "recent":
          return new Date(b.creado_en) - new Date(a.creado_en);

        case "oldest":
          return new Date(a.creado_en) - new Date(b.creado_en);

        case "durationAsc":
          return a.duracion_min - b.duracion_min;

        case "durationDesc":
          return b.duracion_min - a.duracion_min;

        case "name":
          return a.nombre.localeCompare(b.nombre);

        case "playersAsc":
          return (a.num_jugadores || 0) - (b.num_jugadores || 0);

        case "playersDesc":
          return (b.num_jugadores || 0) - (a.num_jugadores || 0);

        case "materialsAsc":
          return (a.num_materiales || 0) - (b.num_materiales || 0);

        case "materialsDesc":
          return (b.num_materiales || 0) - (a.num_materiales || 0);

        case "elementsAsc":
          return (a.num_elementos || 0) - (b.num_elementos || 0);

        case "elementsDesc":
          return (b.num_elementos || 0) - (a.num_elementos || 0);

        default:
          return 0;
      }
    });
  useEffect(() => {
    if (ejercicioInicial && ejercicios.length > 0) {
      handleSelect(Number(ejercicioInicial));
    }
  }, [ejercicios, ejercicioInicial]);

  const handleEdit = () => {
    if (!selectedEjercicio) return;

    navigate(`/entrenamientos/${selectedEjercicio}`);
  };

  const numJugadores =
    previewData?.elementos.filter((e) => e.tipo === "player").length || 0;

  const numMateriales =
    previewData?.elementos.filter((e) => e.tipo === "material").length || 0;
  const getMaterialIcon = (type) => {
    switch (type) {
      case "ball":
        return "sports_soccer";

      case "goal":
        return "rectangle";

      case "cone":
        return "arrow_drop_up";

      case "hurdle":
        return "fence";

      default:
        return "circle";
    }
  };

  const buildExportPayload = async () => {
    if (!previewData) return null;

    // Capturar imagen del campo
    const canvas = await html2canvas(fieldRef.current, {
      backgroundColor: null,
      scale: 2,
    });

    const pitchImage = canvas.toDataURL("image/png");

    // Convertir elementos al formato que espera ExportarResultados
    const elements = previewData.elementos.map((e) => ({
      ...e,
      type: e.tipo,
      subType: e.sub_tipo,
    }));

    const lines = elements.filter((e) => e.type === "line");

    const exerciseMaterials = {
      ball: elements.filter(
        (e) => e.type === "material" && e.subType === "ball",
      ).length,

      goal: elements.filter(
        (e) => e.type === "material" && e.subType === "goal",
      ).length,

      cone: elements.filter(
        (e) => e.type === "material" && e.subType === "cone",
      ).length,

      hurdle: elements.filter(
        (e) => e.type === "material" && e.subType === "hurdle",
      ).length,
    };

    return {
      mode: "exercise",

      ejercicio: {
        titulo: previewData.nombre,
        tipo: previewData.tipo,
        descripcion: previewData.descripcion,
        objetivos: previewData.objetivos,
        beneficios: previewData.beneficios,
        duracion_min: previewData.duracion_min,
      },

      elements,
      lines,
      exerciseMaterials,
      pitchImage,
    };
  };

  return (
    <div className="biblioteca-root">
      <div className="header">
        <div className="Subtitle">
          <h2>Biblioteca de ejercicios</h2>
          <span className="subtitle">Ejercicios guardados</span>
        </div>
      </div>
      <div className="content">
        {/* LEFT */}
        <section className="list">
          <div className="list-header">
            <h3>Ejercicios guardados ({filteredEjercicios.length})</h3>
            <div className="filter-menu">
              <button
                className="icon-btn"
                onClick={() => setShowSortMenu(!showSortMenu)}
              >
                <span className="material-symbols-outlined">filter_list</span>
              </button>

              {showSortMenu && (
                <div className="sort-dropdown">
                  <div className="sort-group-title">Fecha</div>

                  <button
                    onClick={() => {
                      setSortBy("recent");
                      setShowSortMenu(false);
                    }}
                  >
                    <span className="material-symbols-outlined">schedule</span>
                    Más recientes
                  </button>

                  <button
                    onClick={() => {
                      setSortBy("oldest");
                      setShowSortMenu(false);
                    }}
                  >
                    <span className="material-symbols-outlined">history</span>
                    Más antiguos
                  </button>

                  <div className="sort-divider"></div>

                  <div className="sort-group-title">Duración</div>

                  <button
                    onClick={() => {
                      setSortBy("durationAsc");
                      setShowSortMenu(false);
                    }}
                  >
                    <span className="material-symbols-outlined">
                      arrow_upward
                    </span>
                    Menor duración
                  </button>

                  <button
                    onClick={() => {
                      setSortBy("durationDesc");
                      setShowSortMenu(false);
                    }}
                  >
                    <span className="material-symbols-outlined">
                      arrow_downward
                    </span>
                    Mayor duración
                  </button>

                  <div className="sort-divider"></div>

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

                  <div className="sort-group-title">Materiales</div>

                  <button
                    onClick={() => {
                      setSortBy("materialsAsc");
                      setShowSortMenu(false);
                    }}
                  >
                    <span className="material-symbols-outlined">
                      construction
                    </span>
                    Menos materiales
                  </button>

                  <button
                    onClick={() => {
                      setSortBy("materialsDesc");
                      setShowSortMenu(false);
                    }}
                  >
                    <span className="material-symbols-outlined">
                      construction
                    </span>
                    Más materiales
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
              placeholder="Buscar ejercicio..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="filters">
            {["all", "Rondo", "Transiciones", "Finalización"].map((type) => (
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
            {filteredEjercicios.map((ej) => (
              <div
                data-id={ej.id_ejercicio}
                key={ej.id_ejercicio}
                className={`exercise-card ${
                  selectedEjercicio === ej.id_ejercicio ? "active" : ""
                }`}
                onClick={() => handleSelect(ej.id_ejercicio)}
              >
                <div className="exercise-top">
                  <div>
                    <span className="tag">{ej.tipo}</span>
                    <h4>{ej.nombre}</h4>
                  </div>

                  <span className="date">
                    {new Date(ej.creado_en).toLocaleDateString()}
                  </span>
                </div>

                <div className="exercise-meta">
                  <span>
                    <span className="material-symbols-outlined">alarm</span>{" "}
                    {ej.duracion_min} min
                  </span>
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
                <p>Selecciona un ejercicio</p>
              </div>
            ) : (
              <>
                <div className="preview-title">
                  <h2>{previewData.nombre}</h2>

                  <span className="tag">{previewData.tipo}</span>
                </div>

                <div className="exercise-info">
                  <div className="info-card-biblioteca">
                    <span className="material-symbols-outlined">schedule</span>

                    <div>
                      <small>Duración</small>
                      <strong>{previewData.duracion_min} min</strong>
                    </div>
                  </div>

                  <div className="info-card-biblioteca">
                    <span className="material-symbols-outlined">groups</span>

                    <div>
                      <small>Jugadores</small>
                      <strong>{numJugadores}</strong>
                    </div>
                  </div>

                  <div className="info-card-biblioteca">
                    <span className="material-symbols-outlined">
                      sports_soccer
                    </span>

                    <div>
                      <small>Materiales</small>
                      <strong>{numMateriales}</strong>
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

              <h3>Ningún ejercicio seleccionado</h3>

              <p>
                Selecciona un ejercicio de la biblioteca para visualizar su
                táctica y editarlo.
              </p>
            </div>
          )}

          {previewData && (
            <div className="pitch" ref={fieldRef}>
              <div className="pitch-midline" />

              <div className="pitch-center-circle" />

              <div className="pitch-box-big-left" />
              <div className="pitch-box-small-left" />
              <div className="pitch-goal-left" />

              <div className="pitch-box-big-right" />
              <div className="pitch-box-small-right" />
              <div className="pitch-goal-right" />

              {/* DIBUJOS */}
              <svg
                className="drawing-layer"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
              >
                {previewData.elementos
                  .filter((e) => e.tipo === "arrow")
                  .map((line) => (
                    <line
                      key={line.id_elemento}
                      x1={line.x}
                      y1={line.y}
                      x2={line.x2}
                      y2={line.y2}
                      stroke={line.color || "white"}
                      strokeWidth={line.stroke_width || 1}
                    />
                  ))}

                {previewData.elementos
                  .filter((e) => e.tipo === "line")
                  .map((line) => (
                    <polyline
                      key={line.id_elemento}
                      points={JSON.parse(line.path || "[]")
                        .map((p) => `${p.x},${p.y}`)
                        .join(" ")}
                      fill="none"
                      stroke={line.color || "white"}
                      strokeWidth={line.stroke_width || 1}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  ))}
              </svg>

              {/* JUGADORES Y MATERIAL */}
              {previewData.elementos.map((el) => {
                if (el.tipo === "player") {
                  return (
                    <div
                      key={el.id_elemento}
                      className={`player ${el.equipo || ""}`}
                      style={{
                        left: `${el.x}%`,
                        top: `${el.y}%`,
                      }}
                    >
                      {el.sub_tipo}
                    </div>
                  );
                }

                if (el.tipo === "material") {
                  return (
                    <div
                      key={el.id_elemento}
                      className={`field-material ${el.sub_tipo}`}
                      style={{
                        left: `${el.x}%`,
                        top: `${el.y}%`,
                        transform: "translate(-50%, -50%)",
                      }}
                    >
                      <span className="material-symbols-outlined">
                        {getMaterialIcon(el.sub_tipo)}
                      </span>
                    </div>
                  );
                }

                return null;
              })}
            </div>
          )}

          <div className="bottom-bar">
            <div className="buttons">
              <button
                className="secondary"
                onClick={handleEdit}
                disabled={!selectedEjercicio}
              >
                <span className="material-symbols-outlined">edit</span>
                Editar
              </button>
              <button
                onClick={() => {
                  setExerciseToDelete(selectedEjercicio);
                  setConfirmDelete(true);
                }}
                disabled={!selectedEjercicio}
              >
                <span className="material-symbols-outlined">delete</span>
                Eliminar
              </button>
              <button
                className="primary"
                onClick={() => setShowInfo(true)}
                disabled={!selectedEjercicio}
              >
                <span className="material-symbols-outlined">info</span>
                Más información
              </button>
              <button
                className="save-btn secondary"
                disabled={!previewData}
                onClick={async () => {
                  const payload = await buildExportPayload();

                  navigate("/exportarResultados", {
                    state: payload,
                  });
                }}
              >
                <span className="material-symbols-outlined">download</span>
                Exportar ejercicio
              </button>
            </div>
          </div>
        </section>
      </div>
      <Popup
        open={confirmDelete}
        title="Eliminar ejercicio"
        message="¿Seguro que quieres eliminar este ejercicio?"
        type="error"
        icon="warning"
        buttonText="Eliminar"
        onClose={async () => {
          const res = await fetch(`/api/ejercicios/${exerciseToDelete}`, {
            method: "DELETE",
          });

          if (!res.ok) return;

          setEjercicios((prev) =>
            prev.filter((e) => e.id_ejercicio !== exerciseToDelete),
          );

          if (selectedEjercicio === exerciseToDelete) {
            setSelectedEjercicio(null);
            setPreviewData(null);
          }

          setExerciseToDelete(null);
          setConfirmDelete(false);
          setDeleteSuccess(true);
        }}
      >
        <button
          className="popup-btn secondary"
          onClick={() => {
            setConfirmDelete(false);
            setExerciseToDelete(null);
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

          <div className="detail-item">
            <h4>Objetivos</h4>
            <p>{previewData?.objetivos || "No definidos"}</p>
          </div>

          <div className="detail-item">
            <h4>Beneficios</h4>
            <p>{previewData?.beneficios || "No definidos"}</p>
          </div>
        </div>
      </Popup>
    </div>
  );
}
