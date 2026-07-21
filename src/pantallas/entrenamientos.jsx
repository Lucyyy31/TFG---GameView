import "../styles/entrenamientos.css";
import { useNavigate, useParams } from "react-router-dom";
import { useState, useRef, useEffect } from "react";
import html2canvas from "html2canvas";
import Popup from "../componentes/Popup";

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

export default function Entrenamientos() {
  const [fullscreenPitch, setFullscreenPitch] = useState(false);
  const clamp = (value) => Math.max(3, Math.min(97, value));
  const rectRef = useRef(null);
  const navigate = useNavigate();
  const { id } = useParams();
  const [selectedTeam, setSelectedTeam] = useState("team1");

  const [selectedPlayer, setSelectedPlayer] = useState(null);

  const [selectedMaterial, setSelectedMaterial] = useState(null);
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
  const [exerciseMaterials, setExerciseMaterials] = useState({
    ball: 0,
    goal: 0,
    cone: 0,
    hurdle: 0,
  });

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

  const materials = [
    {
      type: "ball",
      label: "Balón",
      icon: "sports_soccer",
    },
    {
      type: "goal",
      label: "Portería",
      icon: "rectangle",
    },
    {
      type: "cone",
      label: "Cono",
      icon: "arrow_drop_up",
    },
    {
      type: "hurdle",
      label: "Valla",
      icon: "fence",
    },
  ];

  const [exerciseData, setExerciseData] = useState({
    titulo: "",
    tipo: "Rondo",
    descripcion: "",
    objetivos: "",
    beneficios: "",
    duracion: "",
  });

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
    const element = elements.find((el) => el.id === id);

    setElements((prev) => prev.filter((el) => el.id !== id));

    if (element?.type === "material") {
      setExerciseMaterials((prev) => ({
        ...prev,
        [element.subType]: Math.max(0, (prev[element.subType] || 0) - 1),
      }));
    }

    setSelectedPlayer(null);
    setSelectedMaterial(null);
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
  const addMaterial = (type) => {
    setElements((prev) => [
      ...prev,
      {
        id: Date.now() + Math.random(),
        type: "material",
        subType: type,
        x: 50 + Math.random() * 15,
        y: 50 + Math.random() * 15,
      },
    ]);

    setExerciseMaterials((prev) => ({
      ...prev,
      [type]: (prev[type] || 0) + 1,
    }));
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

  const buildExportPayload = async () => {
    const canvas = await html2canvas(pitchRef.current, {
      scale: 2,
    });

    return {
      ejercicio: {
        ...exerciseData,
        duracion_min: exerciseData.duracion,
      },
      elements,
      lines,
      exerciseMaterials,
      pitchImage: canvas.toDataURL("image/png"),
      createdAt: new Date().toISOString(),
    };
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

  const validateExercise = () => {
    const missing =
      !exerciseData.titulo.trim() ||
      !exerciseData.descripcion.trim() ||
      !exerciseData.objetivos.trim() ||
      !exerciseData.beneficios.trim() ||
      !exerciseData.tipo.trim() ||
      !exerciseData.duracion;

    if (missing) {
      setPopupMessage(
        "Rellena todos los campos del ejercicio antes de guardar.",
      );
      setSaveSuccess(false);
      setPopupOpen(true);
      return "Faltan campos";
    }

    if (elements.filter((e) => e.type === "player").length === 0) {
      setPopupMessage("Debes añadir al menos un jugador");
      setSaveSuccess(false);
      setPopupOpen(true);
      return "Sin jugadores";
    }
    if (
      !Number.isInteger(Number(exerciseData.duracion)) ||
      Number(exerciseData.duracion) <= 0
    ) {
      setPopupMessage("La duración debe ser un número entero mayor que cero.");
      setSaveSuccess(false);
      setPopupOpen(true);
      return "Duración inválida";
    }

    return null;
  };

  const [popupOpen, setPopupOpen] = useState(false);
  const [popupMessage, setPopupMessage] = useState("");
  const [saveSuccess, setSaveSuccess] = useState(false);
  const clearExercise = () => {
    setExerciseData({
      titulo: "",
      tipo: "Rondo",
      descripcion: "",
      objetivos: "",
      beneficios: "",
      duracion: "",
    });

    setElements([]);
    setLines([]);
    setExerciseMaterials({
      ball: 0,
      goal: 0,
      cone: 0,
      hurdle: 0,
    });

    setSelectedPlayer(null);
    setSelectedMaterial(null);
    setSelectedLine(null);

    localStorage.removeItem("exerciseDraft");
  };
  const saveExercise = async () => {
    const error = validateExercise();
    if (error) return;

    try {
      const id_usuario = Number(localStorage.getItem("id_usuario"));

      const payload = {
        nombre: exerciseData.titulo,
        descripcion: exerciseData.descripcion,
        objetivos: exerciseData.objetivos,
        beneficios: exerciseData.beneficios,
        tipo: exerciseData.tipo,
        duracion_min: Number(exerciseData.duracion),
        id_usuario,

        elementos: [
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
      };

      const url = id ? `/api/ejercicios/${id}` : "/api/ejercicios";

      const method = id ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const error = await res.json();
        console.error(error);

        setPopupMessage("Error al guardar el ejercicio");
        setSaveSuccess(false);
        setPopupOpen(true);
        return;
      }

      setPopupMessage(
        id
          ? "Ejercicio actualizado correctamente"
          : "Ejercicio guardado correctamente",
      );

      setSaveSuccess(true);
      setPopupOpen(true);

      console.log(
        id ? "Ejercicio actualizado ID:" : "Ejercicio creado ID:",
        id,
      );
    } catch (err) {
      console.error(err);
      setPopupMessage("Error de servidor");
      setSaveSuccess(false);
      setPopupOpen(true);
    }
  };

  const saveDraft = () => {
    localStorage.setItem(
      "exerciseDraft",
      JSON.stringify({
        exerciseData,
        elements,
        lines,
        exerciseMaterials,
        selectedTeam,
      }),
    );
  };
  const loadedDraft = useRef(false);

  useEffect(() => {
    queueMicrotask(() => {
      if (id) return;

      const draft = localStorage.getItem("exerciseDraft");

      if (!draft) {
        loadedDraft.current = true;
        return;
      }

      try {
        const data = JSON.parse(draft);

        setExerciseData(
          data.exerciseData ?? {
            titulo: "",
            tipo: "Rondo",
            descripcion: "",
            objetivos: "",
            beneficios: "",
            duracion: "",
          },
        );

        setElements(data.elements ?? []);
        setLines(data.lines ?? []);

        setExerciseMaterials(
          data.exerciseMaterials ?? {
            ball: 0,
            goal: 0,
            cone: 0,
            hurdle: 0,
          },
        );

        setSelectedTeam(data.selectedTeam ?? "team1");
      } catch (error) {
        console.error("Error cargando borrador:", error);
        localStorage.removeItem("exerciseDraft");
      }

      loadedDraft.current = true;
    });
  }, [id]);

  useEffect(() => {
    if (!loadedDraft.current) return;

    const timeout = setTimeout(() => {
      localStorage.setItem(
        "exerciseDraft",
        JSON.stringify({
          exerciseData,
          elements,
          lines,
          exerciseMaterials,
          selectedTeam,
        }),
      );
    }, 800);

    return () => clearTimeout(timeout);
  }, [exerciseData, elements, lines, exerciseMaterials, selectedTeam]);

  useEffect(() => {
    const cargarEjercicio = async () => {
      if (!id) return;

      try {
        const res = await fetch(`/api/ejercicios/detalle/${id}`);

        if (!res.ok) {
          throw new Error("Error cargando ejercicio");
        }

        const data = await res.json();

        console.log("Ejercicio recibido:", data);

        setExerciseData({
          titulo: data.nombre,
          tipo: data.tipo,
          descripcion: data.descripcion,
          objetivos: data.objetivos,
          beneficios: data.beneficios,
          duracion: String(data.duracion_min),
        });

        const elementos = data.elementos
          .filter((el) => el.tipo === "player" || el.tipo === "material")
          .map((el) => ({
            id: Date.now() + Math.random(),
            type: el.tipo,
            subType: el.sub_tipo,
            team: el.equipo,
            x: el.x,
            y: el.y,
          }));

        setElements(elementos);

        const trazos = data.elementos
          .filter((el) => el.tipo === "line" || el.tipo === "arrow")
          .map((el) => {
            if (el.tipo === "arrow") {
              return {
                id: Date.now() + Math.random(),
                type: "arrow",
                color: el.color,
                strokeWidth: el.stroke_width,
                start: {
                  x: el.x,
                  y: el.y,
                },
                end: {
                  x: el.x2,
                  y: el.y2,
                },
              };
            }

            return {
              id: Date.now() + Math.random(),
              type: "pen",
              color: el.color,
              strokeWidth: el.stroke_width,
              points: JSON.parse(el.path),
            };
          });

        setLines(trazos);

        const materiales = {
          ball: 0,
          goal: 0,
          cone: 0,
          hurdle: 0,
        };

        elementos
          .filter((e) => e.type === "material")
          .forEach((e) => {
            materiales[e.subType]++;
          });

        setExerciseMaterials(materiales);
      } catch (error) {
        console.error(error);
      }
    };

    cargarEjercicio();
  }, [id]);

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
          <h1>{id ? "Editar ejercicio" : "Creación de ejercicios"}</h1>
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
            onClick={() => navigate("/bibliotecaEjercicios")}
          >
            <span className="material-symbols-outlined">folder_open</span>
            Abrir ejercicios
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
                        setSelectedMaterial(null);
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

                if (el.type === "material") {
                  return (
                    <div
                      key={el.id}
                      className={`field-material ${el.subType} ${selectedMaterial === el.id ? "selected" : ""}`}
                      style={{
                        left: `${el.x}%`,
                        top: `${el.y}%`,
                        transform: "translate(-50%, -50%)",
                      }}
                      onMouseDown={(e) => {
                        setSelectedMaterial(el.id);
                        setSelectedPlayer(null);
                        startDrag(e, el.id);
                      }}
                    >
                      <span className="material-symbols-outlined">
                        {getMaterialIcon(el.subType)}
                      </span>

                      {selectedMaterial === el.id && (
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
              <h3>Datos del ejercicio</h3>
              <div className="form-grid">
                <div className="form-field">
                  <label>Título del ejercicio</label>
                  <input
                    placeholder="Ej: Rondo 4v2"
                    value={exerciseData.titulo}
                    onChange={(e) =>
                      setExerciseData((prev) => ({
                        ...prev,
                        titulo: e.target.value,
                      }))
                    }
                  />
                </div>

                <div className="form-field">
                  <label>Tipo</label>
                  <select
                    value={exerciseData.tipo}
                    onChange={(e) =>
                      setExerciseData((prev) => ({
                        ...prev,
                        tipo: e.target.value,
                      }))
                    }
                  >
                    <option>Rondo</option>
                    <option>Finalización</option>
                    <option>Transiciones</option>
                  </select>
                </div>

                <div className="form-field full">
                  <label>Descripción</label>
                  <textarea
                    placeholder="Explica el ejercicio..."
                    value={exerciseData.descripcion}
                    onChange={(e) =>
                      setExerciseData((prev) => ({
                        ...prev,
                        descripcion: e.target.value,
                      }))
                    }
                  />
                </div>

                <div className="form-field full">
                  <label>Objetivos</label>
                  <textarea
                    placeholder="Objetivos..."
                    value={exerciseData.objetivos}
                    onChange={(e) =>
                      setExerciseData((prev) => ({
                        ...prev,
                        objetivos: e.target.value,
                      }))
                    }
                  />
                </div>

                <div className="form-field full">
                  <label>Beneficios</label>
                  <textarea
                    placeholder="Beneficios..."
                    value={exerciseData.beneficios}
                    onChange={(e) =>
                      setExerciseData((prev) => ({
                        ...prev,
                        beneficios: e.target.value,
                      }))
                    }
                  />
                </div>

                <div className="form-field">
                  <label>Duración (min)</label>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    inputMode="numeric"
                    value={exerciseData.duracion}
                    onChange={(e) => {
                      const value = e.target.value;

                      if (value === "") {
                        setExerciseData((prev) => ({
                          ...prev,
                          duracion: "",
                        }));
                        return;
                      }

                      if (!/^\d+$/.test(value)) {
                        setPopupMessage(
                          "La duración debe ser un número entero.",
                        );
                        setSaveSuccess(false);
                        setPopupOpen(true);
                        return;
                      }

                      setExerciseData((prev) => ({
                        ...prev,
                        duracion: value,
                      }));
                    }}
                  />
                </div>

                <div className="form-field">
                  <label>Materiales del ejercicio</label>

                  <div className="materials-summary">
                    <div className="material-chip">
                      <span>
                        <span className="material-symbols-outlined">
                          sports_soccer
                        </span>
                        Balones
                      </span>
                      <strong>{exerciseMaterials.ball}</strong>
                    </div>

                    <div className="material-chip">
                      <span>
                        <span className="material-symbols-outlined">
                          rectangle
                        </span>
                        Porterías
                      </span>
                      <strong>{exerciseMaterials.goal}</strong>
                    </div>

                    <div className="material-chip">
                      <span>
                        <span className="material-symbols-outlined">
                          arrow_drop_up
                        </span>
                        Conos
                      </span>
                      <strong>{exerciseMaterials.cone}</strong>
                    </div>

                    <div className="material-chip">
                      <span>
                        <span className="material-symbols-outlined">fence</span>
                        Vallas
                      </span>
                      <strong>{exerciseMaterials.hurdle}</strong>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <button
              className="btn-primary save-exercise-btn"
              onClick={saveExercise}
            >
              <span className="material-symbols-outlined">save</span>
              {id ? "Actualizar ejercicio" : "Guardar ejercicio"}
            </button>
            <button
              className="save-btn secondary"
              onClick={async () => {
                saveDraft();

                navigate("/exportarResultados", {
                  state: await buildExportPayload(),
                });
              }}
            >
              <span className="material-symbols-outlined">download</span>
              Exportar ejercicio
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
              <h3>Materiales</h3>
              <div className="materials">
                {materials.map((material) => (
                  <div
                    key={material.type}
                    className="material"
                    onClick={() => addMaterial(material.type)}
                  >
                    <span className="material-symbols-outlined">
                      {material.icon}
                    </span>
                    <span>{material.label}</span>
                  </div>
                ))}
              </div>
            </div>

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
                  if (id) {
                    // Estamos editando → volver a biblioteca
                    navigate("/bibliotecaEjercicios");
                  } else {
                    // Estamos creando → limpiar formulario
                    clearExercise();
                  }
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
        message="¿Seguro que deseas eliminar todo el ejercicio?"
        type="error"
        icon="warning"
        buttonText="Eliminar"
        onClose={() => {
          clearExercise();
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
