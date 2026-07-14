import { useEffect, useRef, useState } from "react";
import "../styles/campo2D.css";

const FIELD_WIDTH = 105;
const FIELD_HEIGHT = 68;

export default function TacticalField({ idVideo, currentTime, fps }) {
  const canvasRef = useRef(null);
  const wrapperRef = useRef(null);

  const [canvasSize, setCanvasSize] = useState({
    width: 0,
    height: 0,
  });

  const [entities, setEntities] = useState({});
  const [positionsByFrame, setPositionsByFrame] = useState({});
  const [limits, setLimits] = useState(null);
  // ---------------------------------
  // Cargar tracking
  // ---------------------------------

  useEffect(() => {
    fetch("/api/video/" + idVideo + "/tracking")
      .then((r) => r.json())
      .then((data) => {
        if (!data.success) return;

        const entityMap = {};

        data.entities.forEach((entity) => {
          entityMap[entity.id_jugador] = entity;
        });

        setEntities(entityMap);

        const grouped = {};
        const xs = data.positions.map((p) => p.x);
        const ys = data.positions.map((p) => p.y);

        setLimits({
          minX: Math.min(...xs),
          maxX: Math.max(...xs),
          minY: Math.min(...ys),
          maxY: Math.max(...ys),
        });

        data.positions.forEach((pos) => {
          if (!grouped[pos.numero_frame]) {
            grouped[pos.numero_frame] = [];
          }

          grouped[pos.numero_frame].push(pos);
        });

        setPositionsByFrame(grouped);
      });
  }, [idVideo]);

  // ---------------------------------
  // Tamaño del canvas
  // ---------------------------------
  useEffect(() => {
    function updateSize() {
      if (!wrapperRef.current) return;

      setCanvasSize({
        width: wrapperRef.current.clientWidth,
        height: wrapperRef.current.clientHeight,
      });
    }

    updateSize();

    window.addEventListener("resize", updateSize);

    return () => window.removeEventListener("resize", updateSize);
  }, []);

  // ---------------------------------
  // Dibujar frame
  // ---------------------------------
  useEffect(() => {
    if (
      !canvasRef.current ||
      canvasSize.width === 0 ||
      canvasSize.height === 0 ||
      !limits
    )
      return;

    const ctx = canvasRef.current.getContext("2d");

    drawField(ctx, canvasSize.width, canvasSize.height);

    const frameFloat = currentTime * fps;

    const frameA = Math.floor(frameFloat);

    const frameB = frameA + 1;

    const alpha = frameFloat - frameA;

    const positionsA = positionsByFrame[frameA] || [];

    const positionsB = positionsByFrame[frameB] || [];

    const mapB = {};

    positionsB.forEach((p) => {
      mapB[p.id_jugador] = p;
    });

    positionsA.forEach((pA) => {
      const entity = entities[pA.id_jugador];

      if (!entity) return;

      const pB = mapB[pA.id_jugador];

      let pos = pA;

      if (pB) {
        pos = {
          x: pA.x + (pB.x - pA.x) * alpha,

          y: pA.y + (pB.y - pA.y) * alpha,
        };
      }

      drawEntity(ctx, entity, pos, canvasSize.width, canvasSize.height, limits);
    });
  }, [currentTime, fps, entities, positionsByFrame, canvasSize, limits]);

  return (
    <div ref={wrapperRef} className="tacticalWrapper">
      <canvas
        ref={canvasRef}
        width={canvasSize.width}
        height={canvasSize.height}
        className="tacticalCanvas"
      />
    </div>
  );
}

// =======================================================
// DIBUJAR CAMPO
// =======================================================

function drawField(ctx, width, height) {
  ctx.clearRect(0, 0, width, height);

  ctx.fillStyle = "#2e7d32";
  ctx.fillRect(0, 0, width, height);

  const margin = 20;

  const fieldWidth = width - margin * 2;
  const fieldHeight = height - margin * 2;

  const sx = fieldWidth / 105;
  const sy = fieldHeight / 68;

  const X = (x) => margin + x * sx;
  const Y = (y) => margin + y * sy;

  ctx.strokeStyle = "white";
  ctx.lineWidth = 2;

  // Exterior
  ctx.strokeRect(margin, margin, fieldWidth, fieldHeight);

  // Línea central
  ctx.beginPath();
  ctx.moveTo(X(52.5), Y(0));
  ctx.lineTo(X(52.5), Y(68));
  ctx.stroke();

  // Círculo central
  ctx.beginPath();
  ctx.arc(X(52.5), Y(34), 9.15 * sx, 0, Math.PI * 2);
  ctx.stroke();

  // Punto central
  ctx.beginPath();
  ctx.arc(X(52.5), Y(34), 2, 0, Math.PI * 2);
  ctx.fillStyle = "white";
  ctx.fill();

  // Área grande izquierda
  ctx.strokeRect(X(0), Y(13.84), 16.5 * sx, 40.32 * sy);

  // Área pequeña izquierda
  ctx.strokeRect(X(0), Y(24.84), 5.5 * sx, 18.32 * sy);

  // Punto penalti izquierda
  ctx.beginPath();
  ctx.arc(X(11), Y(34), 2, 0, Math.PI * 2);
  ctx.fill();

  // Área grande derecha
  ctx.strokeRect(X(105 - 16.5), Y(13.84), 16.5 * sx, 40.32 * sy);

  // Área pequeña derecha
  ctx.strokeRect(X(105 - 5.5), Y(24.84), 5.5 * sx, 18.32 * sy);

  // Punto penalti derecha
  ctx.beginPath();
  ctx.arc(X(94), Y(34), 2, 0, Math.PI * 2);
  ctx.fill();
}

// =======================================================
// DIBUJAR ENTIDADES
// =======================================================

function drawEntity(ctx, entity, position, canvasWidth, canvasHeight, limits) {
  const margin = 20;

  const fieldWidth = canvasWidth - margin * 2;
  const fieldHeight = canvasHeight - margin * 2;

  const x =
    margin +
    ((position.x - limits.minX) / (limits.maxX - limits.minX)) * fieldWidth;

  const y =
    margin +
    ((position.y - limits.minY) / (limits.maxY - limits.minY)) * fieldHeight;
  let color = "white";
  let radius = 10;

  switch (entity.tipo) {
    case "jugador":
      color = entity.equipo === "team_0" ? "#2196f3" : "#f44336";
      radius = 10;
      break;

    case "arbitro":
      color = "#ffd600";
      radius = 8;
      break;

    case "balon":
      color = "white";
      radius = 5;
      break;

    default:
      color = "white";
  }

  // -----------------------------
  // Balón
  // -----------------------------

  if (entity.tipo === "balon") {
    ctx.beginPath();
    ctx.fillStyle = "white";
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "black";
    ctx.lineWidth = 2;
    ctx.stroke();

    return;
  }

  // -----------------------------
  // Árbitro
  // -----------------------------

  if (entity.tipo === "arbitro") {
    ctx.save();

    ctx.translate(x, y);
    ctx.rotate(Math.PI / 4);

    ctx.fillStyle = "#ffd600";
    ctx.fillRect(-6, -6, 12, 12);

    ctx.restore();

    return;
  }

  // -----------------------------
  // Jugador
  // -----------------------------

  ctx.beginPath();
  ctx.fillStyle = color;
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "white";
  ctx.lineWidth = 2;
  ctx.stroke();

  // ID del tracking

  ctx.fillStyle = "white";
  ctx.font = "12px Arial";
  ctx.textAlign = "center";

  ctx.fillText(entity.id_tracking, x, y - 15);
}
