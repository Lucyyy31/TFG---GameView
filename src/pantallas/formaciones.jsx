import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import "../styles/formaciones.css";
import Header from "../componentes/header";
import Sidebar from "../componentes/sidebar";
import RecommendationModal from "../pantallas/recomendacionModal";
import Popup from "../componentes/Popup";

export default function Formaciones() {
  const navigate = useNavigate();

  const [formations, setFormations] = useState([]);
  const [selectedFilter, setSelectedFilter] = useState("Todas");
  const [selectedFormation, setSelectedFormation] = useState(null);
  const storedUser = JSON.parse(localStorage.getItem("usuario") || "{}");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [formationToDelete, setFormationToDelete] = useState(null);

  const roleMap = {
    GK: "Portero",

    CB: "Defensa Central",
    LB: "Lateral Izquierdo",
    RB: "Lateral Derecho",
    LWB: "Carrilero Izquierdo",
    RWB: "Carrilero Derecho",

    CDM: "Medio Defensivo",
    CM: "Centrocampista",
    LM: "Interior Izquierdo",
    RM: "Interior Derecho",
    CAM: "Media Punta",

    LW: "Extremo Izquierdo",
    RW: "Extremo Derecho",
    CF: "Segundo Delantero",
    ST: "Delantero Centro",
  };
  const [recommendations, setRecommendations] = useState([]);
  const [recommendationMode, setRecommendationMode] = useState(false);
  const [isRecommendationModalOpen, setIsRecommendationModalOpen] =
    useState(false);

  const handleApplyRecommendations = async (results) => {
    setRecommendations(results);
    setRecommendationMode(true);

    if (results.length > 0) {
      await handleSelectFormation(results[0].id_formacion);
    }
  };
  // ---------------- INIT ----------------
  useEffect(() => {
    const init = async () => {
      try {
        const res = await fetch(
          `/api/formations?id_usuario=${storedUser.id_usuario}`,
        );
        const data = await res.json();
        setFormations(data);
      } catch (err) {
        console.error("Error loading formations:", err);
      }
    };

    init();
  }, [storedUser?.id_usuario, recommendationMode, recommendations]);

  const resetRecommendations = async () => {
    setRecommendationMode(false);
    setRecommendations([]);
    setSelectedFormation(null);
    setSelectedFilter("Todas");
    const res = await fetch(
      `/api/formations?id_usuario=${storedUser.id_usuario}`,
    );
    const data = await res.json();
    setFormations(data);
  };
  // ---------------- FILTER ----------------
  const handleFilter = async (filter) => {
    setSelectedFilter(filter);

    const params = new URLSearchParams();

    params.append("id_usuario", storedUser.id_usuario);

    if (
      filter === "Ofensiva" ||
      filter === "Defensiva" ||
      filter === "Equilibrada"
    ) {
      params.append("tipo", filter);
    }

    if (filter === "Predeterminadas") {
      params.append("origen", "predeterminadas");
    }

    if (filter === "Personales") {
      params.append("origen", "personales");
    }

    const res = await fetch(`/api/formations?${params}`);

    const data = await res.json();

    setFormations(data);
    setSelectedFormation(null);
  };

  // ---------------- SELECT FORMATION ----------------
  const handleSelectFormation = async (id) => {
    try {
      const res = await fetch(`/api/formations/${id}`);
      const data = await res.json();
      setSelectedFormation(data);
    } catch (err) {
      console.error(err);
    }
  };

  // ---------------- COLORS ----------------
  const getRoleClass = (rol) => {
    if (rol === "GK") return "goalkeeper";

    if (["CB", "LB", "RB", "LWB", "RWB"].includes(rol)) return "defense";

    if (["CDM", "CM", "CAM", "LM", "RM"].includes(rol)) return "midfield";

    return "attack";
  };

  const formationRoles = selectedFormation?.posiciones || [];

  const getGroup = (rol) => {
    if (rol === "GK") return "goalkeeper";

    if (["CB", "LB", "RB", "LWB", "RWB"].includes(rol)) return "defense";

    if (["CDM", "CM", "CAM", "LM", "RM"].includes(rol)) return "midfield";

    return "attack";
  };

  const groupOrder = ["goalkeeper", "defense", "midfield", "attack"];

  const roleOrder = {
    goalkeeper: ["GK"],

    defense: ["CB", "LB", "RB", "LWB", "RWB"],
    midfield: ["CDM", "CM", "CAM", "LM", "RM"],
    attack: ["LW", "RW", "CF", "ST"],
  };

  const uniqueRoles = [...new Set(formationRoles.map((r) => r.rol))].sort(
    (a, b) => {
      const groupA = getGroup(a);
      const groupB = getGroup(b);

      if (groupA !== groupB) {
        return groupOrder.indexOf(groupA) - groupOrder.indexOf(groupB);
      }

      return roleOrder[groupA].indexOf(a) - roleOrder[groupB].indexOf(b);
    },
  );

  const getRoleColor = (rol) => {
    if (rol === "GK") return "#FFD700";
    if (["CB", "LB", "RB", "LWB", "RWB"].includes(rol)) return "#3B82F6";
    if (["CDM", "CM", "CAM", "LM", "RM"].includes(rol)) return "#10B981";
    return "#EF4444";
  };

  const canEditOrDelete =
    selectedFormation &&
    selectedFormation.id_usuario !== null &&
    !recommendationMode;

  return (
    <div className="formaciones-container">
      <main className="formaciones-main">
        {/* LEFT */}
        <div className="left-panel">
          <div>
            <h1>Gestión de Formaciones</h1>
          </div>

          {/* FIELD */}
          <div className="pitch-box">
            <div className="pitch-grid" />

            <div className="pitch-inner">
              <div className="center-line" />
              <div className="center-circle" />

              {/* Área izquierda */}
              <div className="penalty-left" />
              <div className="small-box-left" />
              <div className="goal-left" />

              {/* Área derecha */}
              <div className="penalty-right" />
              <div className="small-box-right" />
              <div className="goal-right" />

              {selectedFormation?.posiciones?.map((p, i) => (
                <div
                  key={i}
                  className={`player ${getRoleClass(p.rol)}`}
                  style={{
                    left: `${p.x_relativo * 100}%`,
                    top: `${p.y_relativo * 100}%`,
                    position: "absolute",
                    transform: "translate(-50%, -50%)",
                    backgroundColor: getRoleColor(p.rol),
                  }}
                >
                  {p.rol}
                </div>
              ))}
            </div>
          </div>

          {/* CONFIG */}
          <div className="config-grid">
            {/* FILTER */}
            <div className="card">
              <label>Tipo de Formación</label>

              <div className="type-chips centered">
                <button
                  className={`type-chip ${
                    selectedFilter === "Todas" ? "active" : ""
                  }`}
                  onClick={() => handleFilter("Todas")}
                >
                  Todas
                </button>

                <button
                  className={`type-chip ${selectedFilter === "Ofensiva" ? "active" : ""}`}
                  onClick={() => handleFilter("Ofensiva")}
                  disabled={recommendationMode}
                >
                  Ofensiva
                </button>

                <button
                  className={`type-chip ${selectedFilter === "Defensiva" ? "active" : ""}`}
                  onClick={() => handleFilter("Defensiva")}
                  disabled={recommendationMode}
                >
                  Defensiva
                </button>

                <button
                  className={`type-chip ${selectedFilter === "Equilibrada" ? "active" : ""}`}
                  onClick={() => handleFilter("Equilibrada")}
                  disabled={recommendationMode}
                >
                  Equilibrada
                </button>
                <button
                  className={`type-chip ${
                    selectedFilter === "Predeterminadas" ? "active" : ""
                  }`}
                  onClick={() => handleFilter("Predeterminadas")}
                >
                  Predeterminadas
                </button>

                <button
                  className={`type-chip ${
                    selectedFilter === "Personales" ? "active" : ""
                  }`}
                  onClick={() => handleFilter("Personales")}
                >
                  Personales
                </button>
              </div>
            </div>

            {/* FORMATIONS */}
            <div className="card">
              <label>
                {recommendationMode
                  ? "Ranking de recomendaciones"
                  : "Esquema Táctico"}
              </label>

              {!recommendationMode ? (
                <div className="formations">
                  {formations.map((f) => {
                    const isUserFormation = f.id_usuario !== null;

                    return (
                      <button
                        key={f.id_formacion}
                        onClick={() => handleSelectFormation(f.id_formacion)}
                        className={`formation-btn ${
                          isUserFormation ? "user" : "default"
                        }`}
                      >
                        <span className="material-symbols-outlined icon">
                          {isUserFormation ? "workspace_premium" : "public"}
                        </span>

                        <span className="name">{f.nombre}</span>

                        <span
                          className={`badge ${
                            isUserFormation ? "user" : "default"
                          }`}
                        >
                          <span className="material-symbols-outlined">
                            {isUserFormation ? "shield_person" : "public"}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="recommendation-ranking">
                  {recommendations.map((recommendation, index) => (
                    <button
                      key={recommendation.id_formacion}
                      className="recommendation-item"
                      onClick={() =>
                        handleSelectFormation(recommendation.id_formacion)
                      }
                    >
                      <div>
                        <strong>#{index + 1}</strong>{" "}
                        {recommendation.formation.nombre}
                      </div>

                      <div className="compatibility">
                        {recommendation.compatibility}%
                      </div>
                    </button>
                  ))}
                  {recommendationMode && (
                    <button
                      className="save-btn secondary"
                      onClick={resetRecommendations}
                    >
                      Reiniciar formaciones
                    </button>
                  )}
                </div>
              )}
            </div>
            <button
              className="save-btn recommendation"
              onClick={() => setIsRecommendationModalOpen(true)}
            >
              Recomendador táctico
            </button>
            <button
              className="save-btn"
              onClick={() => navigate("/crearFormacion")}
              disabled={recommendationMode}
            >
              Crear Formación
            </button>

            <button
              className="save-btn secondary"
              disabled={!canEditOrDelete}
              onClick={() =>
                navigate(`/crearFormacion/${selectedFormation.id_formacion}`)
              }
            >
              Editar Formación
            </button>

            <button
              className="save-btn danger"
              disabled={!canEditOrDelete}
              onClick={() => {
                setFormationToDelete(selectedFormation.id_formacion);
                setConfirmDelete(true);
              }}
            >
              Eliminar Formación
            </button>
          </div>
        </div>

        {/* RIGHT */}
        <div className="right-panel">
          <label>Esquema Seleccionado</label>

          {!selectedFormation ? (
            <div className="card highlight">
              <p>Selecciona una formación</p>
            </div>
          ) : (
            <div className="card highlight">
              <h4>{selectedFormation.nombre}</h4>
              <p>{selectedFormation.descripcion}</p>
              <p>Tipo base: {selectedFormation.tipo_base}</p>

              {/* OFFENSIVE */}
              <div className="stat">
                <span>Ofensivo: </span>
                <span>
                  {Math.round(selectedFormation.indice_ofensivo * 100)}%
                </span>
                <div className="bar">
                  <div
                    style={{
                      width: `${selectedFormation.indice_ofensivo * 100}%`,
                    }}
                  />
                </div>
              </div>

              {/* DEFENSIVE */}
              <div className="stat">
                <span>Defensivo: </span>
                <span>
                  {Math.round(selectedFormation.indice_defensivo * 100)}%
                </span>
                <div className="bar">
                  <div
                    style={{
                      width: `${selectedFormation.indice_defensivo * 100}%`,
                    }}
                  />
                </div>
              </div>

              {/* CONTROL */}
              <div className="stat">
                <span>Control: </span>
                <span>
                  {Math.round(selectedFormation.indice_control * 100)}%
                </span>
                <div className="bar">
                  <div
                    style={{
                      width: `${selectedFormation.indice_control * 100}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          )}
          <div className="card">
            <h3>Leyenda</h3>

            {!selectedFormation ? (
              <p>Selecciona una formación</p>
            ) : (
              <div className="legend-grid">
                {uniqueRoles.map((rol) => {
                  const group = getGroup(rol);

                  return (
                    <div
                      key={rol}
                      className={`legend-item ${group}`}
                      style={{
                        borderLeft: `4px solid ${getRoleColor(rol)}`,
                      }}
                    >
                      <div className="legend-role">
                        <span
                          className="legend-dot"
                          style={{ backgroundColor: getRoleColor(rol) }}
                        />
                        <strong>{rol}</strong> · {roleMap[rol]}
                      </div>

                      <div className="legend-count">
                        x{formationRoles.filter((r) => r.rol === rol).length}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </main>
      <RecommendationModal
        isOpen={isRecommendationModalOpen}
        onClose={() => setIsRecommendationModalOpen(false)}
        onApplyRecommendations={handleApplyRecommendations}
      />
      <Popup
        open={confirmDelete}
        title="Eliminar formación"
        message="¿Seguro que quieres eliminar esta formación?"
        type="error"
        icon="warning"
        buttonText="Eliminar"
        onClose={async () => {
          await fetch(`/api/formations/${formationToDelete}`, {
            method: "DELETE",
          });

          setSelectedFormation(null);

          setConfirmDelete(false);

          handleFilter(selectedFilter);
        }}
      >
        <button
          className="popup-btn secondary"
          onClick={() => {
            setConfirmDelete(false);
            setFormationToDelete(null);
          }}
        >
          Cancelar
        </button>
      </Popup>
    </div>
  );
}
