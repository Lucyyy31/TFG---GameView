import React, { useState, useRef, useEffect } from "react";

// ==========================================
// CONSTANTES Y CONFIGURACIÓN DEL EDITOR
// ==========================================
const TOOLS = {
  PEN: "pen",
  ARROW: "arrow",
  ERASER: "eraser",
  SELECT: "select",
};

const MIN_STROKE = 0.25;
const MAX_STROKE = 10;

const ROLES = {
  Portero: ["GK"],
  Defensa: ["CB", "LB", "RB", "LWB", "RWB"],
  Mediocampo: ["CDM", "CM", "LM", "RM", "CAM"],
  Ataque: ["LW", "RW", "CF", "ST"],
};

const MATERIALS = [
  { type: "ball", label: "Balón", icon: "sports_soccer" },
  { type: "goal", label: "Portería", icon: "rectangle" },
  { type: "cone", label: "Cono", icon: "arrow_drop_up" },
  { type: "hurdle", label: "Valla", icon: "fence" },
];

const COLORS = [
  "#000000",
  "#ef4444",
  "#3b82f6",
  "#22c55e",
  "#eab308",
  "#ffffff",
];

// ==========================================
// HOOK PERSONALIZADO DE ARRASTRE (DRAG)
// ==========================================
const useDrag = (onMove) => {
  const listenersRef = useRef(null);

  useEffect(() => {
    return () => {
      if (!listenersRef.current) return;
      window.removeEventListener("mousemove", listenersRef.current.move);
      window.removeEventListener("mouseup", listenersRef.current.stop);
    };
  }, []);

  const startDrag = (e, id) => {
    const rect = e.currentTarget.parentElement.getBoundingClientRect();

    const move = (ev) => {
      const x = ((ev.clientX - rect.left) / rect.width) * 100;
      const y = ((ev.clientY - rect.top) / rect.height) * 100;
      onMove(id, x, y);
    };

    const stop = () => {
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mouseup", stop);
      listenersRef.current = null;
    };

    listenersRef.current = { move, stop };
    window.addEventListener("mousemove", move);
    window.addEventListener("mouseup", stop);
  };

  return startDrag;
};

// ==========================================
// COMPONENTE PRINCIPAL
// ==========================================
export default function SportsBoardEditor({ onChange }) {
  const [tool, setTool] = useState(TOOLS.SELECT);
  const [color, setColor] = useState("#000000");
  const [activeColor, setActiveColor] = useState("#000000");
  const [strokeWidth, setStrokeWidth] = useState(1);

  const [selectedTeam, setSelectedTeam] = useState("team1");
  const [elements, setElements] = useState([]);
  const [exerciseMaterials, setExerciseMaterials] = useState({
    ball: 0,
    goal: 0,
    cone: 0,
    hurdle: 0,
  });

  const [lines, setLines] = useState([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [selectedLine, setSelectedLine] = useState(null);
  const [draggingLine, setDraggingLine] = useState(false);

  const [history, setHistory] = useState([]);
  const [redoStack, setRedoStack] = useState([]);

  const rectRef = useRef(null);
  const dragStartRef = useRef(null);

  const clamp = (value) => Math.max(3, Math.min(97, value));

  const moveElement = (id, x, y) => {
    setElements((prev) =>
      prev.map((el) =>
        el.id === id ? { ...el, x: clamp(x), y: clamp(y) } : el,
      ),
    );
  };
  const startDrag = useDrag(moveElement);

  const addPlayer = (role) => {
    setElements((prev) => [
      ...prev,
      {
        id: Date.now() + Math.random(),
        type: "player",
        subType: role,
        team: selectedTeam,
        x: 40 + Math.random() * 20,
        y: 40 + Math.random() * 20,
      },
    ]);
  };

  const addMaterial = (type) => {
    setElements((prev) => [
      ...prev,
      {
        id: Date.now() + Math.random(),
        type: "material",
        subType: type,
        x: 40 + Math.random() * 20,
        y: 40 + Math.random() * 20,
      },
    ]);
    setExerciseMaterials((prev) => ({
      ...prev,
      [type]: (prev[type] || 0) + 1,
    }));
  };

  const deleteElement = (id) => {
    const element = elements.find((el) => el.id === id);
    setElements((prev) => prev.filter((el) => el.id !== id));
    if (element?.type === "material") {
      setExerciseMaterials((prev) => ({
        ...prev,
        [element.subType]: Math.max(0, (prev[element.subType] || 0) - 1),
      }));
    }
  };

  const handleMouseDown = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    rectRef.current = rect;
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    if (tool === TOOLS.ERASER) {
      setIsDrawing(true);
      eraseAt(x, y);
      return;
    }
    if (tool === TOOLS.SELECT) {
      selectLineAt(x, y);
      dragStartRef.current = { x, y };
      setDraggingLine(true);
      return;
    }

    setIsDrawing(true);
    setHistory((prev) => [...prev, lines]);
    setRedoStack([]);

    if (tool === TOOLS.ARROW) {
      setLines((prev) => [
        ...prev,
        {
          id: Date.now(),
          type: "arrow",
          color,
          strokeWidth,
          start: { x, y },
          end: { x, y },
        },
      ]);
    } else {
      setLines((prev) => [
        ...prev,
        { id: Date.now(), type: "pen", color, strokeWidth, points: [{ x, y }] },
      ]);
    }
  };

  const handleMouseMove = (e) => {
    if (!rectRef.current) return;
    const rect = rectRef.current;
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    if (tool === TOOLS.SELECT && draggingLine && selectedLine) {
      const dx = x - dragStartRef.current.x;
      const dy = y - dragStartRef.current.y;
      moveSelectedLine(dx, dy);
      dragStartRef.current = { x, y };
      return;
    }
    if (tool === TOOLS.ERASER && isDrawing) {
      eraseAt(x, y);
      return;
    }
    if (!isDrawing) return;

    setLines((prev) =>
      prev.map((line, index) => {
        if (index !== prev.length - 1) return line;
        if (line.type === "arrow") return { ...line, end: { x, y } };
        return { ...line, points: [...line.points, { x, y }] };
      }),
    );
  };

  const handleMouseUp = () => {
    setIsDrawing(false);
    setDraggingLine(false);
    rectRef.current = null;
  };

  const distanceToSegment = (p, a, b) => {
    const l2 = (b.x - a.x) ** 2 + (b.y - a.y) ** 2;
    if (l2 === 0) return Math.hypot(p.x - a.x, p.y - a.y);
    let t = ((p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y)) / l2;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(
      p.x - (a.x + t * (b.x - a.x)),
      p.y - (a.y + t * (b.y - a.y)),
    );
  };

  const selectLineAt = (x, y) => {
    const found = lines.find((line) => {
      const p = { x, y };
      if (line.type === "arrow")
        return distanceToSegment(p, line.start, line.end) < 2;
      return line.points.some(
        (pt, i) =>
          i !== line.points.length - 1 &&
          distanceToSegment(p, pt, line.points[i + 1]) < 2,
      );
    });
    if (found) {
      setSelectedLine(found.id);
      setActiveColor(found.color);
    } else {
      setSelectedLine(null);
    }
  };

  const eraseAt = (x, y) => {
    setLines((prev) =>
      prev.filter((line) => {
        if (line.type === "arrow") {
          const mx = (line.start.x + line.end.x) / 2;
          const my = (line.start.y + line.end.y) / 2;
          return Math.hypot(mx - x, my - y) > 5;
        }
        return !line.points.some((p) => Math.hypot(p.x - x, p.y - y) < 5);
      }),
    );
  };

  const moveSelectedLine = (dx, dy) => {
    setLines((prev) =>
      prev.map((line) => {
        if (line.id !== selectedLine) return line;
        if (line.type === "arrow") {
          return {
            ...line,
            start: { x: clamp(line.start.x + dx), y: clamp(line.start.y + dy) },
            end: { x: clamp(line.end.x + dx), y: clamp(line.end.y + dy) },
          };
        }
        return {
          ...line,
          points: line.points.map((p) => ({
            x: clamp(p.x + dx),
            y: clamp(p.y + dy),
          })),
        };
      }),
    );
  };

  const scaleSelectedLine = (factor) => {
    if (!selectedLine) return;
    setLines((prev) =>
      prev.map((line) => {
        if (line.id !== selectedLine) return line;
        if (line.type === "arrow") {
          const cx = (line.start.x + line.end.x) / 2;
          const cy = (line.start.y + line.end.y) / 2;
          return {
            ...line,
            start: {
              x: cx + (line.start.x - cx) * factor,
              y: cy + (line.start.y - cy) * factor,
            },
            end: {
              x: cx + (line.end.x - cx) * factor,
              y: cy + (line.end.y - cy) * factor,
            },
          };
        }
        const cx =
          line.points.reduce((acc, p) => acc + p.x, 0) / line.points.length;
        const cy =
          line.points.reduce((acc, p) => acc + p.y, 0) / line.points.length;
        return {
          ...line,
          points: line.points.map((p) => ({
            x: cx + (p.x - cx) * factor,
            y: cy + (p.y - cy) * factor,
          })),
        };
      }),
    );
  };

  const rotateSelectedLine = (angleDeg) => {
    if (!selectedLine) return;
    const angle = (angleDeg * Math.PI) / 180;
    setLines((prev) =>
      prev.map((line) => {
        if (line.id !== selectedLine) return line;
        const points =
          line.type === "arrow" ? [line.start, line.end] : line.points;
        const cx = points.reduce((acc, p) => acc + p.x, 0) / points.length;
        const cy = points.reduce((acc, p) => acc + p.y, 0) / points.length;

        const rotate = (p) => ({
          x: clamp(
            cx + (p.x - cx) * Math.cos(angle) - (p.y - cy) * Math.sin(angle),
          ),
          y: clamp(
            cy + (p.x - cx) * Math.sin(angle) + (p.y - cy) * Math.cos(angle),
          ),
        });

        return line.type === "arrow"
          ? { ...line, start: rotate(line.start), end: rotate(line.end) }
          : { ...line, points: line.points.map(rotate) };
      }),
    );
  };

  const changeSelectedColor = (newColor) => {
    setActiveColor(newColor);
    if (selectedLine) {
      setLines((prev) =>
        prev.map((l) =>
          l.id === selectedLine ? { ...l, color: newColor } : l,
        ),
      );
    } else {
      setColor(newColor);
    }
  };

  const changeStrokeWidth = (delta) => {
    if (selectedLine) {
      setLines((prev) =>
        prev.map((l) =>
          l.id === selectedLine
            ? {
                ...l,
                strokeWidth: Math.max(MIN_STROKE, (l.strokeWidth || 1) + delta),
              }
            : l,
        ),
      );
    } else {
      setStrokeWidth((prev) =>
        Math.min(MAX_STROKE, Math.max(MIN_STROKE, prev + delta)),
      );
    }
  };

  const deleteSelectedLine = () => {
    if (!selectedLine) return;
    setLines((prev) => prev.filter((line) => line.id !== selectedLine));
    setSelectedLine(null);
  };

  const undo = () => {
    if (!history.length) return;
    setRedoStack((prev) => [...prev, lines]);
    setLines(history[history.length - 1]);
    setHistory((prev) => prev.slice(0, -1));
  };

  const redo = () => {
    if (!redoStack.length) return;
    setHistory((prev) => [...prev, lines]);
    setLines(redoStack[redoStack.length - 1]);
    setRedoStack((prev) => prev.slice(0, -1));
  };

  const getMaterialIcon = (type) => {
    const mat = MATERIALS.find((m) => m.type === type);
    return mat ? mat.icon : "circle";
  };

  return (
    <div className="editor-container">
      {/* PANEL IZQUIERDO */}
      <aside className="sidebar">
        <div className="sidebar-section">
          <h2 className="section-title">Pizarra de Dibujo</h2>
          <div className="tools-grid">
            <button
              onClick={() => setTool(TOOLS.SELECT)}
              className={`tool-btn ${tool === TOOLS.SELECT ? "active" : ""}`}
              title="Seleccionar Trazo"
            >
              <span className="material-symbols-outlined">near_me</span>
            </button>
            <button
              onClick={() => setTool(TOOLS.PEN)}
              className={`tool-btn ${tool === TOOLS.PEN ? "active" : ""}`}
              title="Lápiz / Mano alzada"
            >
              <span className="material-symbols-outlined">edit</span>
            </button>
            <button
              onClick={() => setTool(TOOLS.ARROW)}
              className={`tool-btn ${tool === TOOLS.ARROW ? "active" : ""}`}
              title="Flecha Táctica"
            >
              <span className="material-symbols-outlined">trending_flat</span>
            </button>
            <button
              onClick={() => setTool(TOOLS.ERASER)}
              className={`tool-btn ${tool === TOOLS.ERASER ? "active" : ""}`}
              title="Borrador"
            >
              <span className="material-symbols-outlined">eraser</span>
            </button>
          </div>

          <div className="history-controls">
            <button
              onClick={undo}
              disabled={!history.length}
              className="history-btn"
            >
              <span className="material-symbols-outlined">undo</span>
            </button>
            <div className="stroke-adjuster">
              <button
                onClick={() => changeStrokeWidth(-0.25)}
                className="stroke-btn"
              >
                -
              </button>
              <span className="stroke-text">
                {selectedLine ? "Trazo Sel." : `Grosor: ${strokeWidth}`}
              </span>
              <button
                onClick={() => changeStrokeWidth(0.25)}
                className="stroke-btn"
              >
                +
              </button>
            </div>
            <button
              onClick={redo}
              disabled={!redoStack.length}
              className="history-btn"
            >
              <span className="material-symbols-outlined">redo</span>
            </button>
          </div>
        </div>

        <div className="sidebar-section">
          <h3 className="sub-section-title">Color del Trazo</h3>
          <div className="color-palette">
            {COLORS.map((c) => (
              <button
                key={c}
                onClick={() => changeSelectedColor(c)}
                style={{ backgroundColor: c }}
                className={`color-swatch ${activeColor === c ? "selected" : ""}`}
              />
            ))}
          </div>
        </div>

        <hr className="divider" />

        <div className="sidebar-section">
          <h2 className="section-title">Insertar Jugadores</h2>
          <div className="team-selector">
            <button
              onClick={() => setSelectedTeam("team1")}
              className={`team-tab team1-tab ${selectedTeam === "team1" ? "active" : ""}`}
            >
              Equipo A
            </button>
            <button
              onClick={() => setSelectedTeam("team2")}
              className={`team-tab team2-tab ${selectedTeam === "team2" ? "active" : ""}`}
            >
              Equipo B
            </button>
          </div>
          <div className="roles-container">
            {Object.keys(ROLES).map((category) => (
              <div key={category} className="role-category">
                <span className="category-label">{category}</span>
                <div className="role-buttons">
                  {ROLES[category].map((role) => (
                    <button
                      key={role}
                      onClick={() => addPlayer(role)}
                      className="role-btn"
                    >
                      +{role}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <hr className="divider" />

        <div className="sidebar-section">
          <h2 className="section-title">Materiales</h2>
          <div className="materials-grid">
            {MATERIALS.map((mat) => (
              <button
                key={mat.type}
                onClick={() => addMaterial(mat.type)}
                className="material-btn"
              >
                <span className="material-symbols-outlined">{mat.icon}</span>
                <span>
                  {mat.label} ({exerciseMaterials[mat.type]})
                </span>
              </button>
            ))}
          </div>
        </div>
      </aside>

      {/* ÁREA CENTRAL DEL CAMPO */}
      <main className="main-pitch-area">
        <div
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          className="soccer-pitch"
        >
          {/* MARCAS DEL CAMPO */}
          <div className="pitch-markings">
            <div className="center-line" />
            <div className="center-circle" />
            <div className="center-spot" />
            <div className="penalty-area-left" />
            <div className="goal-area-left" />
            <div className="penalty-area-right" />
            <div className="goal-area-right" />
          </div>

          {/* CAPA VECTORIAL (SVG) */}
          <svg className="vector-layer">
            <defs>
              {COLORS.map((c) => (
                <marker
                  key={`arrow-${c}`}
                  id={`arrowhead-${c.replace("#", "")}`}
                  markerWidth="10"
                  markerHeight="7"
                  refX="8"
                  refY="3.5"
                  orient="auto"
                >
                  <polygon points="0 0, 10 3.5, 0 7" fill={c} />
                </marker>
              ))}
            </defs>
            {lines.map((line) => {
              const isSelected = line.id === selectedLine;
              if (line.type === "arrow") {
                return (
                  <line
                    key={line.id}
                    x1={`${line.start.x}%`}
                    y1={`${line.start.y}%`}
                    x2={`${line.end.x}%`}
                    y2={`${line.end.y}%`}
                    stroke={line.color}
                    strokeWidth={line.strokeWidth}
                    strokeDasharray={isSelected ? "4" : "none"}
                    markerEnd={`url(#arrowhead-${line.color.replace("#", "")})`}
                  />
                );
              }
              const pathData = line.points
                .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x}% ${p.y}%`)
                .join(" ");
              return (
                <path
                  key={line.id}
                  d={pathData}
                  fill="none"
                  stroke={line.color}
                  strokeWidth={line.strokeWidth}
                  strokeDasharray={isSelected ? "4" : "none"}
                />
              );
            })}
          </svg>

          {/* ELEMENTOS ARRASTRABLES */}
          {elements.map((el) => (
            <div
              key={el.id}
              onMouseDown={(e) => {
                e.stopPropagation();
                startDrag(e, el.id);
              }}
              style={{ left: `${el.x}%`, top: `${el.y}%` }}
              className="draggable-element"
            >
              {el.type === "player" ? (
                <div
                  className={`player-icon ${el.team === "team1" ? "team1-bg" : "team2-bg"}`}
                >
                  {el.subType}
                </div>
              ) : (
                <div className="material-icon">
                  <span className="material-symbols-outlined">
                    {getMaterialIcon(el.subType)}
                  </span>
                </div>
              )}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  deleteElement(el.id);
                }}
                className="delete-element-btn"
              >
                ×
              </button>
            </div>
          ))}
        </div>

        {/* MODAL / CONTEXT MENU */}
        {selectedLine && (
          <div className="context-menu">
            <span className="context-title">Trazo Activo:</span>
            <div className="context-group">
              <button
                onClick={() => scaleSelectedLine(0.9)}
                className="context-btn text-bold"
              >
                Escala -
              </button>
              <button
                onClick={() => scaleSelectedLine(1.1)}
                className="context-btn text-bold"
              >
                Escala +
              </button>
            </div>
            <div className="context-group">
              <button
                onClick={() => rotateSelectedLine(-15)}
                className="context-btn material-symbols-outlined"
              >
                rotate_left
              </button>
              <button
                onClick={() => rotateSelectedLine(15)}
                className="context-btn material-symbols-outlined"
              >
                rotate_right
              </button>
            </div>
            <button
              onClick={deleteSelectedLine}
              className="context-delete-btn"
              title="Eliminar trazo"
            >
              <span className="material-symbols-outlined">delete</span>
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
