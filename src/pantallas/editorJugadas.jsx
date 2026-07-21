import { useNavigate, useParams } from "react-router-dom";
import { useState, useRef, useEffect } from "react";
import Popup from "../componentes/Popup";
import "../styles/editorJugadas.css";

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

    listenersRef.current = {
      move,
      stop,
    };

    window.addEventListener("mousemove", move);
    window.addEventListener("mouseup", stop);
  };

  return startDrag;
};

export default function EditorJugadas() {
  const [fullscreenPitch, setFullscreenPitch] = useState(false);
  const clamp = (value) => Math.max(3, Math.min(97, value));
  const rectRef = useRef(null);
  const navigate = useNavigate();
  const [selectedTeam, setSelectedTeam] = useState("team1");

  const [selectedPlayer, setSelectedPlayer] = useState(null);
  const [elements, setElements] = useState([]);
  const MIN_STROKE = 0.25;
  const MAX_STROKE = 10;
  const [strokeWidth, setStrokeWidth] = useState(0.5);

  const TOOLS = {
    PEN: "pen",
    ARROW: "arrow",
    ERASER: "eraser",
    SELECT: "select",
    REDO: "redo",
    UNDO: "undo",
    MASGROSOR: "mas_grosor",
    MENOSGROSOR: "menos_grosor",
  };
  const [tool, setTool] = useState(TOOLS.SELECT);
  const [color, setColor] = useState("#000000");
  const [lines, setLines] = useState([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [history, setHistory] = useState([]);
  const [redoStack, setRedoStack] = useState([]);
  const [selectedLine, setSelectedLine] = useState(null);
  const [draggingLine, setDraggingLine] = useState(false);
  const dragStartRef = useRef(null);
  const hasSelectedLine = selectedLine !== null;
  const [activeColor, setActiveColor] = useState("#000000");
  const { idJugada } = useParams();
  const [redirectAfterPopup, setRedirectAfterPopup] = useState(false);

  const isEditing = Boolean(idJugada);
  const setColorHandler = (c) => {
    setColor(c);
    setActiveColor(c);
  };
  const changeSelectedStrokeWidth = (delta) => {
    setLines((prev) =>
      prev.map((line) => {
        if (line.id !== selectedLine) return line;

        return {
          ...line,
          strokeWidth: Math.max(0.25, (line.strokeWidth || 1) + delta),
        };
      }),
    );
  };

  const roles = {
    Portero: ["GK"],

    Defensa: ["CB", "LB", "RB", "LWB", "RWB"],

    Mediocampo: ["CDM", "CM", "LM", "RM", "CAM"],

    Ataque: ["LW", "RW", "CF", "ST"],
  };

  const addPlayer = (role) => {
    const currentTeamPlayers = elements.filter(
      (el) => el.type === "player" && el.team === selectedTeam,
    ).length;

    if (currentTeamPlayers >= 11) {
      setPopupMessage("Un equipo no puede tener más de 11 jugadores.");
      setSaveSuccess(false);
      setPopupOpen(true);
      return;
    }

    setElements((prev) => [
      ...prev,
      {
        id: Date.now() + Math.random(),
        type: "player",
        subType: role,
        team: selectedTeam,
        x: 50 + Math.random() * 15,
        y: 50 + Math.random() * 15,
      },
    ]);
  };

  const moveElement = (id, x, y) => {
    setElements((prev) =>
      prev.map((el) =>
        el.id === id
          ? {
              ...el,
              x: clamp(x),
              y: clamp(y),
            }
          : el,
      ),
    );
  };
  const deleteElement = (id) => {
    setElements((prev) => prev.filter((el) => el.id !== id));

    setSelectedPlayer(null);
  };

  const startDrag = useDrag(moveElement);

  const team1Count = elements.filter(
    (el) => el.type === "player" && el.team === "team1",
  ).length;

  const team2Count = elements.filter(
    (el) => el.type === "player" && el.team === "team2",
  ).length;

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
    if (tool !== TOOLS.SELECT) {
      setSelectedLine(null);
    }

    if (tool === TOOLS.SELECT) {
      selectLineAt(x, y);
      dragStartRef.current = {
        x,
        y,
      };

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
        {
          id: Date.now(),
          type: "pen",
          color,
          strokeWidth,
          points: [{ x, y }],
        },
      ]);
    }
  };
  const handleMouseMove = (e) => {
    if (tool === TOOLS.SELECT && draggingLine && selectedLine) {
      const rect = rectRef.current;

      const x = ((e.clientX - rect.left) / rect.width) * 100;

      const y = ((e.clientY - rect.top) / rect.height) * 100;

      const dx = x - dragStartRef.current.x;

      const dy = y - dragStartRef.current.y;

      moveSelectedLine(dx, dy);

      dragStartRef.current = {
        x,
        y,
      };

      return;
    }
    if (tool === TOOLS.ERASER) {
      const rect = rectRef.current;

      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;

      eraseAt(x, y);

      return;
    }
    if (!isDrawing) return;

    const rect = rectRef.current;
    if (!rect) return;

    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    setLines((prev) =>
      prev.map((line, index) => {
        if (index !== prev.length - 1) return line;

        if (line.type === "arrow") {
          return {
            ...line,
            end: { x, y },
          };
        }

        return {
          ...line,
          points: [...line.points, { x, y }],
        };
      }),
    );
  };
  const handleMouseUp = () => {
    setIsDrawing(false);
    setDraggingLine(false);
    rectRef.current = null;
  };

  const eraseAt = (x, y) => {
    setLines((prev) =>
      prev.filter((line) => {
        if (line.type === "arrow") {
          const mx = (line.start.x + line.end.x) / 2;
          const my = (line.start.y + line.end.y) / 2;

          const distance = Math.sqrt((mx - x) ** 2 + (my - y) ** 2);

          return distance > 5;
        }

        return !line.points.some((p) => {
          const distance = Math.sqrt((p.x - x) ** 2 + (p.y - y) ** 2);

          return distance < 5;
        });
      }),
    );
  };

  const scaleSelectedLine = (factor) => {
    if (!selectedLine) return;
    setLines((prev) =>
      prev.map((line) => {
        if (line.id !== selectedLine) return line;
        if (line.type === "arrow") {
          const centerX = (line.start.x + line.end.x) / 2;
          const centerY = (line.start.y + line.end.y) / 2;

          return {
            ...line,
            start: {
              x: centerX + (line.start.x - centerX) * factor,
              y: centerY + (line.start.y - centerY) * factor,
            },
            end: {
              x: centerX + (line.end.x - centerX) * factor,
              y: centerY + (line.end.y - centerY) * factor,
            },
          };
        }
        const centerX =
          line.points.reduce((acc, p) => acc + p.x, 0) / line.points.length;

        const centerY =
          line.points.reduce((acc, p) => acc + p.y, 0) / line.points.length;

        return {
          ...line,
          points: line.points.map((p) => ({
            x: centerX + (p.x - centerX) * factor,
            y: centerY + (p.y - centerY) * factor,
          })),
        };
      }),
    );
  };
  const undo = () => {
    if (!history.length) return;

    const previous = history[history.length - 1];

    setRedoStack((prev) => [...prev, lines]);

    setLines(previous);

    setHistory((prev) => prev.slice(0, -1));
  };

  const redo = () => {
    if (!redoStack.length) return;

    const next = redoStack[redoStack.length - 1];

    setHistory((prev) => [...prev, lines]);

    setLines(next);

    setRedoStack((prev) => prev.slice(0, -1));
  };
  const selectLineAt = (x, y) => {
    const found = lines.find((line) => {
      const p = { x, y };

      if (line.type === "arrow") {
        return distanceToSegment(p, line.start, line.end) < 2;
      }

      return line.points.some((pt, i) => {
        if (i === line.points.length - 1) return false;
        return distanceToSegment(p, pt, line.points[i + 1]) < 2;
      });
    });

    if (found) {
      setSelectedLine(found.id);
      setActiveColor(found.color);
    } else {
      setSelectedLine(null);
    }
  };

  const deleteSelectedLine = () => {
    if (!selectedLine) return;

    setLines((prev) => prev.filter((line) => line.id !== selectedLine));

    setSelectedLine(null);
  };
  const moveSelectedLine = (dx, dy) => {
    setLines((prev) =>
      prev.map((line) => {
        if (line.id !== selectedLine) return line;

        if (line.type === "arrow") {
          return {
            ...line,
            start: {
              x: clamp(line.start.x + dx),
              y: clamp(line.start.y + dy),
            },
            end: {
              x: clamp(line.end.x + dx),
              y: clamp(line.end.y + dy),
            },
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
  const rotateSelectedLineBy = (angleDeg) => {
    if (!selectedLine) return;

    const angle = (angleDeg * Math.PI) / 180;

    setLines((prev) =>
      prev.map((line) => {
        if (line.id !== selectedLine) return line;

        const points =
          line.type === "arrow" ? [line.start, line.end] : line.points;

        const xs = points.map((p) => p.x);
        const ys = points.map((p) => p.y);

        const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
        const cy = (Math.min(...ys) + Math.max(...ys)) / 2;

        const rotate = (p) => {
          const dx = p.x - cx;
          const dy = p.y - cy;

          return {
            x: clamp(cx + dx * Math.cos(angle) - dy * Math.sin(angle)),
            y: clamp(cy + dx * Math.sin(angle) + dy * Math.cos(angle)),
          };
        };

        if (line.type === "arrow") {
          return {
            ...line,
            start: rotate(line.start),
            end: rotate(line.end),
          };
        }

        return {
          ...line,
          points: line.points.map(rotate),
        };
      }),
    );
  };

  const distanceToSegment = (p, a, b) => {
    const l2 = (b.x - a.x) ** 2 + (b.y - a.y) ** 2;
    if (l2 === 0) return Math.hypot(p.x - a.x, p.y - a.y);

    let t = ((p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y)) / l2;
    t = Math.max(0, Math.min(1, t));

    const x = a.x + t * (b.x - a.x);
    const y = a.y + t * (b.y - a.y);

    return Math.hypot(p.x - x, p.y - y);
  };

  const changeTool = (newTool) => {
    setTool(newTool);
    setSelectedLine(null);
  };

  const handleStrokeUp = () => {
    setStrokeWidth((prev) => Math.min(MAX_STROKE, prev + 0.25));
    setTool(TOOLS.MASGROSOR);
  };
  const handleStrokeDown = () => {
    setStrokeWidth((prev) => Math.max(MIN_STROKE, prev - 0.25));
    setTool(TOOLS.MENOSGROSOR);
  };

  const displayedStrokeWidth = selectedLine
    ? (lines.find((l) => l.id === selectedLine)?.strokeWidth ?? strokeWidth)
    : strokeWidth;

  const pitchRef = useRef(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [popupOpen, setPopupOpen] = useState(false);
  const [popupMessage, setPopupMessage] = useState("");
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [playData, setPlayData] = useState({
    nombre: "",
    tipo: "Ataque",
    descripcion: "",
  });

  const clearPlay = () => {
    setElements([]);
    setLines([]);
    setSelectedPlayer(null);
    setSelectedLine(null);

    setPlayData({
      nombre: "",
      tipo: "Ataque",
      descripcion: "",
    });

    localStorage.removeItem("playDraft");
  };
  const validatePlay = () => {
    const id_usuario = Number(localStorage.getItem("id_usuario"));

    if (!id_usuario) {
      return "Debes iniciar sesión para guardar una jugada.";
    }

    // Datos de la jugada
    if (!playData.nombre.trim()) {
      return "Debes escribir el nombre de la jugada.";
    }

    if (!playData.tipo.trim()) {
      return "Debes seleccionar el tipo de jugada.";
    }

    if (!playData.descripcion.trim()) {
      return "Debes escribir una descripción de la jugada.";
    }

    // Jugadores
    const players = elements.filter((el) => el.type === "player");

    if (players.length === 0) {
      return "Debes añadir al menos un jugador a la jugada.";
    }

    const team1Players = players.filter((el) => el.team === "team1").length;

    const team2Players = players.filter((el) => el.team === "team2").length;

    if (team1Players > 11 || team2Players > 11) {
      return "Un equipo no puede tener más de 11 jugadores.";
    }

    return null;
  };

  const savePlay = async () => {
    // COMPROBACIONES
    if (!playData.nombre.trim()) {
      setPopupMessage("Debes introducir un nombre para la jugada.");
      setSaveSuccess(false);
      setPopupOpen(true);
      return;
    }

    if (!playData.tipo.trim()) {
      setPopupMessage("Debes seleccionar un tipo de jugada.");
      setSaveSuccess(false);
      setPopupOpen(true);
      return;
    }

    if (!playData.descripcion.trim()) {
      setPopupMessage("Debes introducir una descripción.");
      setSaveSuccess(false);
      setPopupOpen(true);
      return;
    }

    const jugadores = elements.filter((el) => el.type === "player");

    if (jugadores.length === 0) {
      setPopupMessage("Debes añadir al menos un jugador.");
      setSaveSuccess(false);
      setPopupOpen(true);
      return;
    }

    const equipos = [...new Set(jugadores.map((j) => j.team))];

    if (equipos.length === 0) {
      setPopupMessage("La jugada debe tener jugadores asignados a un equipo.");
      setSaveSuccess(false);
      setPopupOpen(true);
      return;
    }
    const validationError = validatePlay();

    if (validationError) {
      setPopupMessage(validationError);
      setSaveSuccess(false);
      setPopupOpen(true);
      return;
    }

    console.log("idJugada:", idJugada);
    console.log("isEditing:", isEditing);
    try {
      const id_usuario = Number(localStorage.getItem("id_usuario"));
      console.log("ID USUARIO:", id_usuario);
      let url = "/api/jugadas";
      let method = "POST";

      if (isEditing) {
        url = `/api/jugadas/${idJugada}`;
        method = "PUT";
      }

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id_usuario,
          nombre: playData.nombre,
          tipo: playData.tipo,
          descripcion: playData.descripcion,

          elementos: [
            // jugadores y materiales
            ...elements.map((el) => ({
              tipo: el.type,
              sub_tipo: el.subType || null,
              equipo: el.team || null,
              x: el.x ?? null,
              y: el.y ?? null,
              x2: null,
              y2: null,
              color: null,
              stroke_width: null,
              path: null,
            })),

            // líneas y flechas
            ...lines.map((line) => {
              if (line.type === "arrow") {
                return {
                  tipo: "arrow",
                  sub_tipo: null,
                  equipo: null,
                  x: line.start.x,
                  y: line.start.y,
                  x2: line.end.x,
                  y2: line.end.y,
                  color: line.color,
                  stroke_width: line.strokeWidth,
                  path: null,
                };
              }

              return {
                tipo: "line",
                sub_tipo: null,
                equipo: null,
                x: null,
                y: null,
                x2: null,
                y2: null,
                color: line.color,
                stroke_width: line.strokeWidth,
                path: JSON.stringify(line.points),
              };
            }),
          ],
        }),
      });

      if (!res.ok) {
        const error = await res.json();
        console.error(error);

        setPopupMessage("Error al guardar la jugada");
        setSaveSuccess(false);
        setPopupOpen(true);
        return;
      }

      const data = await res.json();
      const { id_jugada } = data;

      if (isEditing) {
        setPopupMessage("Jugada actualizada correctamente");
        setRedirectAfterPopup(true);
      } else {
        setPopupMessage("Jugada guardada correctamente");
        clearPlay();
      }
      setSaveSuccess(true);
      setPopupOpen(true);

      console.log("Jugada creado con ID:", id_jugada);
    } catch (err) {
      console.error(err);
      setPopupMessage("Error de servidor");
      setSaveSuccess(false);
      setPopupOpen(true);
    }
  };

  const loadedDraft = useRef(false);

  useEffect(() => {
    queueMicrotask(() => {
      const draft = localStorage.getItem("playDraft");

      if (!draft) {
        loadedDraft.current = true;
        return;
      }

      const data = JSON.parse(draft);
      setPlayData(data.playData);
      setElements(data.elements);
      setLines(data.lines);

      setSelectedTeam(data.selectedTeam);

      loadedDraft.current = true;
    });
  }, []);

  useEffect(() => {
    if (!loadedDraft.current) return;

    const timeout = setTimeout(() => {
      localStorage.setItem(
        "playDraft",
        JSON.stringify({
          playData,
          elements,
          lines,
          selectedTeam,
        }),
      );
    }, 800);

    return () => clearTimeout(timeout);
  }, [elements, lines, selectedTeam, playData]);

  useEffect(() => {
    if (!isEditing) return;

    const loadJugada = async () => {
      const res = await fetch(`/api/jugadas/detalle/${idJugada}`);

      if (!res.ok) return;

      const data = await res.json();

      setPlayData({
        nombre: data.nombre,
        tipo: data.tipo,
        descripcion: data.descripcion || "",
      });

      const jugadores = (data.elementos || [])
        .filter((e) => e.tipo === "player")
        .map((e) => ({
          id: e.id_elemento,
          type: "player",
          subType: e.sub_tipo,
          team: e.equipo,
          x: e.x,
          y: e.y,
        }));

      const dibujos = (data.elementos || [])
        .filter((e) => e.tipo === "line" || e.tipo === "arrow")
        .map((e) => {
          if (e.tipo === "arrow") {
            return {
              id: e.id_elemento,
              type: "arrow",
              start: {
                x: e.x,
                y: e.y,
              },
              end: {
                x: e.x2,
                y: e.y2,
              },
              color: e.color,
              strokeWidth: e.stroke_width,
            };
          }

          return {
            id: e.id_elemento,
            type: "pen",
            points:
              typeof e.path === "string" ? JSON.parse(e.path) : e.path || [],
            color: e.color,
            strokeWidth: e.stroke_width,
          };
        });

      setElements(jugadores);
      setLines(dibujos);
    };

    loadJugada();
  }, [idJugada, isEditing]);

  const changeSelectedColor = (newColor) => {
    if (!selectedLine) return;

    setActiveColor(newColor);

    setLines((prev) =>
      prev.map((line) =>
        line.id === selectedLine
          ? {
              ...line,
              color: newColor,
            }
          : line,
      ),
    );
  };

  return (
    <>
      <div className="training-root">
        <div>
          <h1>{isEditing ? "Editar jugada" : "Creación de jugadas"}</h1>
        </div>
        {/* TOOLBAR */}
        <div className="toolbar">
          <div className="toolbar-tools">
            <button
              className={`tool-btn ${tool === TOOLS.SELECT ? "active" : ""}`}
              title="Seleccionar"
              onClick={() => changeTool(TOOLS.SELECT)}
            >
              <span className="material-symbols-outlined">ads_click</span>
            </button>
            <button
              className={`tool-btn ${tool === TOOLS.PEN ? "active" : ""}`}
              title="Lápiz"
              onClick={() => changeTool(TOOLS.PEN)}
            >
              <span className="material-symbols-outlined">edit</span>
            </button>

            <button
              className={`tool-btn ${tool === TOOLS.ARROW ? "active" : ""}`}
              title="Flecha"
              onClick={() => changeTool(TOOLS.ARROW)}
            >
              <span className="material-symbols-outlined">trending_flat</span>
            </button>

            <button className="tool-btn" title="Deshacer" onClick={undo}>
              <span
                className="material-symbols-outlined"
                title="UNDO"
                onClick={() => changeTool(TOOLS.UNDO)}
              >
                undo
              </span>
            </button>

            <button className="tool-btn" title="Rehacer" onClick={redo}>
              <span
                className="material-symbols-outlined"
                title="Redo"
                onClick={() => changeTool(TOOLS.REDO)}
              >
                redo
              </span>
            </button>
            <button
              className={`tool-btn ${tool === TOOLS.ERASER ? "active" : ""}`}
              title="Borrar"
              onClick={() => changeTool(TOOLS.ERASER)}
            >
              <span className="material-symbols-outlined">ink_eraser</span>
            </button>
            <button
              className="tool-btn"
              title="MASGROSOR"
              onClick={handleStrokeUp}
            >
              <span className="material-symbols-outlined">line_weight</span>+
            </button>

            <button
              className="tool-btn"
              title="MENOSGROSOR"
              onClick={handleStrokeDown}
            >
              <span className="material-symbols-outlined">line_weight</span>-
            </button>

            <button
              className="tool-btn"
              disabled={!hasSelectedLine}
              onClick={() => scaleSelectedLine(1.2)}
            >
              +
            </button>

            <button
              className="tool-btn"
              disabled={!hasSelectedLine}
              onClick={() => scaleSelectedLine(0.8)}
            >
              -
            </button>
            <button
              className="tool-btn"
              title="Eliminar trazo"
              disabled={!hasSelectedLine}
              onClick={deleteSelectedLine}
            >
              <span className="material-symbols-outlined">delete</span>
            </button>
            <button
              className="tool-btn"
              disabled={!hasSelectedLine}
              onClick={() => rotateSelectedLineBy(15)}
            >
              ↻
            </button>

            <button
              className="tool-btn"
              disabled={!hasSelectedLine}
              onClick={() => rotateSelectedLineBy(-15)}
            >
              ↺
            </button>
            <button
              className="tool-btn"
              disabled={!hasSelectedLine}
              onClick={() => changeSelectedStrokeWidth(0.25)}
            >
              + grosor
            </button>

            <button
              className="tool-btn"
              disabled={!hasSelectedLine}
              onClick={() => changeSelectedStrokeWidth(-0.25)}
            >
              - grosor
            </button>
            {/* colores */}
            <div className="color-palette">
              <button
                className={`color green ${activeColor === "#000000" ? "active" : ""}`}
                onClick={() => {
                  if (selectedLine) {
                    changeSelectedColor("#000000");
                  } else {
                    setColorHandler("#000000");
                  }
                }}
              />
              <button
                className={`color red ${activeColor === "#ff4d4d" ? "active" : ""}`}
                onClick={() => {
                  if (selectedLine) {
                    changeSelectedColor("#ff4d4d");
                  } else {
                    setColorHandler("#ff4d4d");
                  }
                }}
              />
              <button
                className={`color blue ${activeColor === "#4da3ff" ? "active" : ""}`}
                onClick={() => {
                  if (selectedLine) {
                    changeSelectedColor("#4da3ff");
                  } else {
                    setColorHandler("#4da3ff");
                  }
                }}
              />
              <button
                className={`color white ${activeColor === "#ffffff" ? "active" : ""}`}
                onClick={() => {
                  if (selectedLine) {
                    changeSelectedColor("#ffffff");
                  } else {
                    setColorHandler("#ffffff");
                  }
                }}
              />
            </div>
          </div>
          <div className="toolbar-right"></div>
        </div>
        <div className="toolbar-left">
          <button
            className="btn-outline"
            onClick={() => navigate("/bibliotecaJugadas")}
          >
            <span className="material-symbols-outlined">folder_open</span>
            Abrir biblioteca de jugadas
          </button>
          <div className="stroke-info">
            <span>✏ {displayedStrokeWidth}px</span>
          </div>
          <div
            className="active-color"
            style={{
              background: activeColor,
            }}
          />
        </div>

        {/* CONTENT */}
        <div className="training-content">
          {/* LEFT */}
          <div className="left">
            <div
              className="pitch"
              ref={pitchRef}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
            >
              <div className="pitch-midline" />
              <div className="pitch-center-circle" />

              <div className="pitch-box-big-left" />
              <div className="pitch-box-small-left" />
              <div className="pitch-goal-left" />

              <div className="pitch-box-big-right" />
              <div className="pitch-box-small-right" />
              <div className="pitch-goal-right" />
              <svg
                className="drawing-layer"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
              >
                <defs>
                  {lines.map((line) => (
                    <marker
                      id={`arrow-head-${line.id}`}
                      key={line.id}
                      viewBox="0 0 12 12"
                      refX="11"
                      refY="6"
                      markerWidth="8"
                      markerHeight="8"
                      orient="auto"
                    >
                      <path d="M0,0 L12,6 L0,12 L3,6 Z" fill={line.color} />
                    </marker>
                  ))}
                </defs>
                {lines.map((line) => {
                  if (line.type === "arrow") {
                    return (
                      <line
                        x1={line.start.x}
                        y1={line.start.y}
                        x2={line.end.x}
                        y2={line.end.y}
                        stroke={line.color}
                        strokeWidth={line.strokeWidth}
                        key={line.id}
                        markerEnd={`url(#arrow-head-${line.id})`}
                      />
                    );
                  }

                  return (
                    <polyline
                      key={line.id}
                      points={line.points.map((p) => `${p.x},${p.y}`).join(" ")}
                      fill="none"
                      stroke={selectedLine === line.id ? "#ffd700" : line.color}
                      strokeWidth={
                        selectedLine === line.id
                          ? (line.strokeWidth || 1) + 0.5
                          : line.strokeWidth || 1
                      }
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  );
                })}
              </svg>
              {elements.map((el) => {
                if (el.type === "player") {
                  return (
                    <div
                      key={el.id}
                      className={`player ${el.team} ${selectedPlayer === el.id ? "selected" : ""}`}
                      style={{ left: `${el.x}%`, top: `${el.y}%` }}
                      onMouseDown={(e) => {
                        setSelectedPlayer(el.id);

                        startDrag(e, el.id);
                      }}
                    >
                      {el.subType}

                      {selectedPlayer === el.id && (
                        <button
                          className="delete-player"
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteElement(el.id);
                          }}
                        >
                          ×
                        </button>
                      )}
                    </div>
                  );
                }
                return null;
              })}
            </div>
            <div className="form-card">
              <h3>Datos de la jugada</h3>
              <div className="form-grid">
                <div className="form-field">
                  <label>Nombre de la jugada</label>
                  <input
                    value={playData.nombre}
                    onChange={(e) =>
                      setPlayData({
                        ...playData,

                        nombre: e.target.value,
                      })
                    }
                  />
                </div>

                <div className="form-field">
                  <label>Tipo</label>
                  <select
                    value={playData.tipo}
                    onChange={(e) =>
                      setPlayData({
                        ...playData,

                        tipo: e.target.value,
                      })
                    }
                  >
                    <option>Ataque</option>
                    <option>Defensa</option>
                    <option>Transición</option>
                    <option>ABP</option>
                  </select>
                </div>

                <div className="form-field full">
                  <label>Descripción</label>
                  <textarea
                    value={playData.descripcion}
                    onChange={(e) =>
                      setPlayData({
                        ...playData,

                        descripcion: e.target.value,
                      })
                    }
                  />
                </div>
              </div>
            </div>
            <button
              className="btn-primary save-exercise-btn"
              onClick={savePlay}
            >
              <span className="material-symbols-outlined">save</span>
              {isEditing ? "Actualizar jugada" : "Guardar jugada"}
            </button>

            <button
              className="save-btn danger"
              onClick={() => setConfirmDelete(true)}
            >
              <span className="material-symbols-outlined">delete</span>
              Eliminar borrador
            </button>
          </div>

          {/* RIGHT */}
          <div className="right">
            <div className="card">
              <h3>Jugadores</h3>
              <div className="team-stats">
                <div className="team-stat team1">
                  <span className="dot team1" />
                  <div>
                    <p className="label">Equipo 1</p>
                    <p className="value">{team1Count}</p>
                  </div>
                </div>

                <div className="team-stat team2">
                  <span className="dot team2" />
                  <div>
                    <p className="label">Equipo 2</p>
                    <p className="value">{team2Count}</p>
                  </div>
                </div>
              </div>
              <div className="team-selector">
                <button
                  className={`team-btn ${
                    selectedTeam === "team1" ? "active-team1" : ""
                  }`}
                  onClick={() => setSelectedTeam("team1")}
                >
                  Equipo 1
                </button>

                <button
                  className={`team-btn ${
                    selectedTeam === "team2" ? "active-team2" : ""
                  }`}
                  onClick={() => setSelectedTeam("team2")}
                >
                  Equipo 2
                </button>
              </div>

              {Object.entries(roles).map(([group, positions]) => (
                <div key={group} className="role-group">
                  <h4 className="role-group-title">{group}</h4>

                  <div className="roles">
                    {positions.map((role) => (
                      <div
                        key={role}
                        className="role-card"
                        onClick={() => addPlayer(role)}
                      >
                        <div className="role-circle">{role}</div>

                        <span className="role-label">{getRoleName(role)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      {popupOpen && (
        <div className="popup-overlay">
          <div className="popup">
            <h3>Información</h3>

            <p>{popupMessage}</p>

            <button
              onClick={() => {
                setPopupOpen(false);

                if (saveSuccess) {
                  <button
                    onClick={() => {
                      setPopupOpen(false);

                      if (redirectAfterPopup) {
                        setRedirectAfterPopup(false);
                        navigate("/bibliotecaJugadas");
                      }
                    }}
                  >
                    Aceptar
                  </button>;
                }
              }}
            >
              Aceptar
            </button>
          </div>
        </div>
      )}
      <Popup
        open={confirmDelete}
        title="Eliminar borrador"
        message="¿Seguro que deseas eliminar toda la jugada?"
        type="error"
        icon="warning"
        buttonText="Eliminar"
        onClose={() => {
          clearPlay();
          setConfirmDelete(false);
        }}
      >
        <button
          className="popup-btn secondary"
          onClick={() => setConfirmDelete(false)}
        >
          Cancelar
        </button>
      </Popup>
      {fullscreenPitch && (
        <div className="fullscreen-overlay">
          <div className="fullscreen-editor">
            <button
              className="close-editor"
              onClick={() => setFullscreenPitch(false)}
            >
              ✕
            </button>

            {/* aquí va EXACTAMENTE el mismo campo */}
          </div>
        </div>
      )}
    </>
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
