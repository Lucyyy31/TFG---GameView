import { useEffect, useRef, useState } from "react";
import "../styles/campo2D.css";

const FIELD_WIDTH = 105;
const FIELD_HEIGHT = 68;

export default function TacticalField({ idVideo, currentFrame }) {
  const canvasRef = useRef(null);
  const wrapperRef = useRef(null);

  const [canvasSize, setCanvasSize] = useState({
    width: 0,
    height: 0,
  });

  const [entities, setEntities] = useState({});
  const [positionsByFrame, setPositionsByFrame] = useState({});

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
    if (!canvasRef.current || canvasSize.width === 0 || canvasSize.height === 0)
      return;

    const ctx = canvasRef.current.getContext("2d");

    drawField(ctx, canvasSize.width, canvasSize.height);

    const scaleX = canvasSize.width / FIELD_WIDTH;
    const scaleY = canvasSize.height / FIELD_HEIGHT;

    const framePositions = positionsByFrame[currentFrame] || [];

    framePositions.forEach((pos) => {
      const entity = entities[pos.id_jugador];

      if (!entity) return;

      drawEntity(ctx, entity, pos, scaleX, scaleY);
    });
  }, [currentFrame, entities, positionsByFrame, canvasSize]);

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

  ctx.strokeStyle = "white";
  ctx.lineWidth = 3;

  ctx.strokeRect(20, 20, width - 40, height - 40);

  ctx.beginPath();
  ctx.moveTo(width / 2, 20);
  ctx.lineTo(width / 2, height - 20);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(width / 2, height / 2, 70, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeRect(20, 190, 120, 300);
  ctx.strokeRect(width - 140, 190, 120, 300);
}

// =======================================================
// DIBUJAR ENTIDADES
// =======================================================

function drawEntity(ctx, entity, position, scaleX, scaleY) {
  const x = position.x * scaleX;
  const y = position.y * scaleY;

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
