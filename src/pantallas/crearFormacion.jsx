import "../styles/crearFormacion.css";
import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import Popup from "../componentes/Popup";
import { useNavigate } from "react-router-dom";

export default function CrearFormacion() {
  const navigate = useNavigate();
  const [players, setPlayers] = useState([]);
  const [selectedPlayer, setSelectedPlayer] = useState(null);

  const [offensive, setOffensive] = useState(78);
  const [defensive, setDefensive] = useState(42);
  const [control, setControl] = useState(65);

  const [offensiveLocked, setOffensiveLocked] = useState(false);
  const [defensiveLocked, setDefensiveLocked] = useState(false);
  const [controlLocked, setControlLocked] = useState(false);

  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");
  const [type, setType] = useState("Ofensiva");
  const storedUser = JSON.parse(localStorage.getItem("usuario"));
  const { id } = useParams();
  const isEdit = !!id;

  const roles = {
    Portero: ["GK"],

    Defensa: ["CB", "LB", "RB", "LWB", "RWB"],

    Mediocampo: ["CDM", "CM", "LM", "RM", "CAM"],

    Ataque: ["LW", "RW", "CF", "ST"],
  };
  const [popup, setPopup] = useState({
    open: false,
    title: "",
    message: "",
    type: "info",
    success: false,
  });
  const [errors, setErrors] = useState({
    name: false,
    desc: false,
    type: false,
    players: false,
  });

  const saveFormation = async () => {
    // VALIDACIONES

    if (!name.trim() || !desc.trim() || !type || players.length !== 11) {
      setErrors({
        name: !name.trim(),
        desc: !desc.trim(),
        type: !type,
        players: players.length !== 11,
      });

      setPopup({
        open: true,
        title: "Error",
        message:
          "Debes rellenar todos los campos y colocar exactamente 11 jugadores en el campo.",
        type: "error",
        success: false,
      });

      return;
    }

    const payload = {
      nombre: name,
      descripcion: desc,
      tipo_base: type,
      indice_ofensivo: offensive / 100,
      indice_defensivo: defensive / 100,
      indice_control: control / 100,

      id_usuario: storedUser.id_usuario,

      posiciones: players.map((p) => ({
        role: p.role,
        x: p.x / 100,
        y: p.y / 100,
      })),
    };
    try {
      const url = isEdit ? `/api/formations/${id}` : `/api/formations`;

      const method = isEdit ? "PUT" : "POST";
      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error("Error guardando");
      }

      setPopup({
        open: true,
        title: "Éxito",
        message: isEdit
          ? "La formación se ha actualizado correctamente."
          : "La formación se ha creado correctamente.",
        type: "success",
        success: true,
      });
    } catch (error) {
      console.error(error);

      setPopup({
        open: true,
        title: "Error",
        message: "Ha habido un problema a la hora de guardar la formación.",
        type: "error",
        success: false,
      });
    }
  };
  const resetForm = () => {
    setPlayers([]);

    setName("");
    setDesc("");
    setType("Ofensiva");

    setOffensive(78);
    setDefensive(42);
    setControl(65);

    setOffensiveLocked(false);
    setDefensiveLocked(false);
    setControlLocked(false);

    setSelectedPlayer(null);
  };

  const addPlayer = (role) => {
    setPlayers((prev) => [
      ...prev,
      {
        id: Date.now() + Math.random(),
        role,
        x: 50 + Math.random() * 15,
        y: 50 + Math.random() * 15,
      },
    ]);
  };

  const movePlayer = (id, x, y) => {
    setPlayers((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              x: Math.max(3, Math.min(97, x)),
              y: Math.max(3, Math.min(97, y)),
            }
          : p,
      ),
    );
  };

  const deletePlayer = (id) => {
    setPlayers((prev) => prev.filter((p) => p.id !== id));
    setSelectedPlayer(null);
  };

  useEffect(() => {
    if (!isEdit) return;

    const loadFormation = async () => {
      const res = await fetch(`/api/formations/${id}`);
      const data = await res.json();

      setName(data.nombre);
      setDesc(data.descripcion);
      setType(data.tipo_base);
      setOffensive(Math.round(data.indice_ofensivo * 100));

      setDefensive(Math.round(data.indice_defensivo * 100));

      setControl(Math.round(data.indice_control * 100));
      setPlayers(
        data.posiciones.map((p) => ({
          id: Date.now() + Math.random(),
          role: p.rol,
          x: p.x_relativo * 100,
          y: p.y_relativo * 100,
        })),
      );
    };

    loadFormation();
  }, [id, isEdit]);

  return (
    <div className="layout">
      <main className="main">
        <div className="header">
          <div className="Subtitle">
            <span className="subtitle">Personalización</span>
            <h2>Configuración de Táctica</h2>
            <span className="subtitle">{isEdit ? "Edición" : "Creación"}</span>
          </div>
        </div>

        <div className="grid">
          {/* IZQUIERDA */}
          <div className="grid-left">
            <Pitch
              players={players}
              movePlayer={movePlayer}
              selectedPlayer={selectedPlayer}
              setSelectedPlayer={setSelectedPlayer}
              deletePlayer={deletePlayer}
              errors={errors}
            />

            <RoleSelector roles={roles} onAdd={addPlayer} />
          </div>

          {/* DERECHA */}
          <aside className="grid-right">
            <FormacionPanel
              name={name}
              desc={desc}
              type={type}
              setName={setName}
              setDesc={setDesc}
              setType={setType}
              saveFormation={saveFormation}
              errors={errors}
              isEdit={isEdit}
            />
            <div className="panel">
              <h3>Análisis táctico</h3>

              <Slider
                label="Ofensivo"
                value={offensive}
                setValue={setOffensive}
                locked={offensiveLocked}
                setLocked={setOffensiveLocked}
                color="green"
              />
              <Slider
                label="Defensivo"
                value={defensive}
                setValue={setDefensive}
                locked={defensiveLocked}
                setLocked={setDefensiveLocked}
                color="red"
              />
              <Slider
                label="Control"
                value={control}
                setValue={setControl}
                locked={controlLocked}
                setLocked={setControlLocked}
                color="blue"
              />
            </div>
          </aside>
        </div>
      </main>
      <Popup
        open={popup.open}
        title={popup.title}
        message={popup.message}
        type={popup.type}
        icon={
          popup.type === "success"
            ? "check_circle"
            : popup.type === "error"
              ? "error"
              : "info"
        }
        buttonText={popup.success ? "Aceptar" : "Revisar"}
        onClose={() => {
          setPopup((prev) => ({ ...prev, open: false }));

          if (!popup.success) {
            // highlight ya existe por errors
            // focus automático
            const firstError = errors.name
              ? "name"
              : errors.type
                ? "type"
                : errors.desc
                  ? "desc"
                  : errors.players
                    ? "pitch"
                    : null;

            if (firstError === "name") document.querySelector("input")?.focus();
            if (firstError === "desc")
              document.querySelector("textarea")?.focus();
            if (firstError === "type")
              document.querySelector("select")?.focus();

            if (firstError === "pitch") {
              document.querySelector(".pitch")?.scrollIntoView({
                behavior: "smooth",
                block: "center",
              });
            }
          }

          if (popup.success) {
            if (isEdit) {
              navigate("/formaciones");
            } else {
              resetForm();
            }
          }
        }}
      />
    </div>
  );
}

/* ================= PITCH ================= */

function Pitch({
  players,
  movePlayer,
  selectedPlayer,
  setSelectedPlayer,
  deletePlayer,
  errors,
}) {
  return (
    <div className={`pitch ${errors.players ? "pitch-error" : ""}`}>
      <div className="pitch-midline" />
      <div className="pitch-center-circle" />

      {/* LADO IZQUIERDO */}
      <div className="pitch-box-big-left" />
      <div className="pitch-box-small-left" />
      <div className="pitch-goal-left" />

      {/* LADO DERECHO */}
      <div className="pitch-box-big-right" />
      <div className="pitch-box-small-right" />
      <div className="pitch-goal-right" />

      {players.map((player) => (
        <div
          key={player.id}
          className={`player ${selectedPlayer === player.id ? "selected" : ""}`}
          style={{ left: `${player.x}%`, top: `${player.y}%` }}
          onMouseDown={(e) => {
            setSelectedPlayer(player.id);

            const rect = e.currentTarget.parentElement.getBoundingClientRect();

            const onMouseMove = (ev) => {
              const x = ((ev.clientX - rect.left) / rect.width) * 100;
              const y = ((ev.clientY - rect.top) / rect.height) * 100;
              movePlayer(player.id, x, y);
            };

            const onMouseUp = () => {
              window.removeEventListener("mousemove", onMouseMove);
              window.removeEventListener("mouseup", onMouseUp);
            };

            window.addEventListener("mousemove", onMouseMove);
            window.addEventListener("mouseup", onMouseUp);
          }}
        >
          {player.role}

          {selectedPlayer === player.id && (
            <button
              className="delete-player"
              onMouseDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                deletePlayer(player.id);
              }}
            >
              ×
            </button>
          )}
        </div>
      ))}
    </div>
  );
}

/* ================= SLIDER ================= */

function Slider({ label, value, setValue, locked, setLocked, color }) {
  return (
    <div className="slider">
      <div className="slider-top">
        <span>{label}</span>

        <div className="slider-actions">
          <span className={`value ${color}`}>{value}%</span>

          {!locked ? (
            <button className="mini-btn accept" onClick={() => setLocked(true)}>
              OK
            </button>
          ) : (
            <button className="mini-btn edit" onClick={() => setLocked(false)}>
              Editar
            </button>
          )}
        </div>
      </div>

      <input
        type="range"
        min="0"
        max="100"
        value={value}
        disabled={locked}
        onChange={(e) => setValue(Number(e.target.value))}
      />
    </div>
  );
}

/* ================= FORM ================= */

function FormacionPanel({
  name,
  desc,
  type,
  setName,
  setDesc,
  setType,
  saveFormation,
  errors,
  isEdit,
}) {
  return (
    <div className="panel form-card">
      <h3>Datos de la formación</h3>

      <div className="form-group">
        <label>Nombre</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ej: 4-3-3 ofensivo"
          className={errors.name ? "input-error" : ""}
        />
      </div>

      <div className="form-group">
        <label>Tipo de formación</label>
        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          className={errors.type ? "input-error" : ""}
        >
          <option>Ofensiva</option>
          <option>Defensiva</option>
          <option>Equilibrada</option>
        </select>
      </div>

      <div className="form-group">
        <label>Descripción</label>
        <textarea
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
          placeholder="Describe la idea táctica..."
          className={errors.desc ? "input-error" : ""}
        />
      </div>
      <button className="save-formation-btn" onClick={saveFormation}>
        {isEdit ? "Actualizar formación" : "Guardar formación"}
      </button>
    </div>
  );
}

/* ================= ROLES ================= */

function RoleSelector({ roles, onAdd }) {
  return (
    <div className="panel">
      <h3>Jugadores disponibles</h3>

      {Object.entries(roles).map(([category, categoryRoles]) => (
        <div key={category} className="role-group">
          <h4 className="role-group-title">{category}</h4>

          <div className="roles">
            {categoryRoles.map((role) => (
              <div key={role} className="role-card" onClick={() => onAdd(role)}>
                <div className="role-circle">{role}</div>

                <span className="role-label">{getRoleName(role)}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function getRoleName(role) {
  const names = {
    // PORTERO
    GK: "Portero",

    // DEFENSA
    CB: "Defensa Central",
    LB: "Lateral Izquierdo",
    RB: "Lateral Derecho",
    LWB: "Carrilero Izquierdo",
    RWB: "Carrilero Derecho",

    // MEDIOCAMPO
    CDM: "Medio Defensivo",
    CM: "Centrocampista",
    LM: "Interior Izquierdo",
    RM: "Interior Derecho",
    CAM: "Media Punta",

    // ATAQUE
    LW: "Extremo Izquierdo",
    RW: "Extremo Derecho",
    CF: "Segundo Delantero",
    ST: "Delantero Centro",
  };

  return names[role] || role;
}
