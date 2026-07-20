import { useEffect, useRef } from "react";
import "../styles/campo2D.css";

export default function TacticalField({
  currentFrame,
  frameProgress,
  framesData,
  width,
  height,
}) {
  const canvasRef = useRef(null);
  function drawField(ctx, w, h) {
    const margin = 20;

    const fieldX = margin;
    const fieldY = margin;
    const fieldW = w - margin * 2;
    const fieldH = h - margin * 2;

    ctx.fillStyle = "#2e7d32";
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = "white";
    ctx.lineWidth = 2;

    //---------------------------------
    // Exterior
    //---------------------------------

    ctx.strokeRect(fieldX, fieldY, fieldW, fieldH);

    //---------------------------------
    // Línea central
    //---------------------------------

    ctx.beginPath();
    ctx.moveTo(fieldX + fieldW / 2, fieldY);
    ctx.lineTo(fieldX + fieldW / 2, fieldY + fieldH);
    ctx.stroke();

    //---------------------------------
    // Círculo central
    //---------------------------------

    const radius = fieldH * 0.13;

    ctx.beginPath();
    ctx.arc(fieldX + fieldW / 2, fieldY + fieldH / 2, radius, 0, Math.PI * 2);
    ctx.stroke();

    //---------------------------------
    // Punto central
    //---------------------------------

    ctx.beginPath();
    ctx.arc(fieldX + fieldW / 2, fieldY + fieldH / 2, 3, 0, Math.PI * 2);
    ctx.fillStyle = "white";
    ctx.fill();

    //---------------------------------
    // Áreas grandes
    //---------------------------------

    const areaDepth = fieldW * 0.16;
    const areaHeight = fieldH * 0.4;

    ctx.strokeRect(
      fieldX,
      fieldY + (fieldH - areaHeight) / 2,
      areaDepth,
      areaHeight,
    );

    ctx.strokeRect(
      fieldX + fieldW - areaDepth,
      fieldY + (fieldH - areaHeight) / 2,
      areaDepth,
      areaHeight,
    );

    //---------------------------------
    // Áreas pequeñas
    //---------------------------------

    const smallDepth = fieldW * 0.06;
    const smallHeight = fieldH * 0.18;

    ctx.strokeRect(
      fieldX,
      fieldY + (fieldH - smallHeight) / 2,
      smallDepth,
      smallHeight,
    );

    ctx.strokeRect(
      fieldX + fieldW - smallDepth,
      fieldY + (fieldH - smallHeight) / 2,
      smallDepth,
      smallHeight,
    );

    //---------------------------------
    // Porterías
    //---------------------------------

    const goalDepth = 8;
    const goalHeight = fieldH * 0.1;

    ctx.strokeRect(
      fieldX - goalDepth,
      fieldY + (fieldH - goalHeight) / 2,
      goalDepth,
      goalHeight,
    );

    ctx.strokeRect(
      fieldX + fieldW,
      fieldY + (fieldH - goalHeight) / 2,
      goalDepth,
      goalHeight,
    );

    //---------------------------------
    // Puntos de penalti
    //---------------------------------

    const penaltyDistance = fieldW * 0.11;

    ctx.beginPath();
    ctx.arc(fieldX + penaltyDistance, fieldY + fieldH / 2, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(
      fieldX + fieldW - penaltyDistance,
      fieldY + fieldH / 2,
      3,
      0,
      Math.PI * 2,
    );
    ctx.fill();
    //---------------------------------
    // Leyenda
    //---------------------------------

    const legendX = w - 150;
    const legendY = 30;

    function legendItem(color, text) {
      ctx.beginPath();
      ctx.arc(legendX, legendY + legendItem.offset, 7, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.strokeStyle = "black";
      ctx.stroke();

      ctx.fillStyle = "white";
      ctx.font = "14px Arial";
      ctx.textAlign = "left";
      ctx.fillText(text, legendX + 18, legendY + legendItem.offset + 4);

      legendItem.offset += 25;
    }

    legendItem.offset = 0;

    legendItem("#2196f3", "Equipo 1");
    legendItem("#f44336", "Equipo 2");
    legendItem("white", "Balón");
  }

  function drawObject(
    ctx,
    obj,
    currentFrame,
    frameProgress,
    framesData,
    videoWidth,
    videoHeight,
    canvasWidth,
    canvasHeight,
  ) {
    console.log(obj);
    //----------------------------------
    // Escalar coordenadas
    //----------------------------------

    const margin = 20;

    const fieldWidth = canvasWidth - margin * 2;
    const fieldHeight = canvasHeight - margin * 2;

    //----------------------------------
    // Buscar el mismo jugador
    // en el siguiente frame
    //----------------------------------

    let interpX = obj.x;
    let interpY = obj.y;

    const nextFrame = framesData[currentFrame + 1];

    if (nextFrame) {
      const nextObj = nextFrame.find((p) => p.id === obj.id);

      if (nextObj) {
        interpX = obj.x + (nextObj.x - obj.x) * frameProgress;

        interpY = obj.y + (nextObj.y - obj.y) * frameProgress;
      }
    }

    //----------------------------------
    // Escalar
    //----------------------------------

    const x = margin + (interpX / videoWidth) * fieldWidth;

    const y = margin + (interpY / videoHeight) * fieldHeight;
    console.log(x, y);
    //----------------------------------
    // Color
    //----------------------------------

    let color = "white";

    if (obj.tipo === "balon") color = "white";
    else if (obj.equipo === "team_0") color = "#2196f3";
    else color = "#f44336";

    //----------------------------------
    // Dibujar
    //----------------------------------

    ctx.beginPath();

    ctx.arc(
      x,

      y,

      obj.tipo === "balon" ? 6 : 10,

      0,

      Math.PI * 2,
    );

    ctx.fillStyle = color;

    ctx.fill();

    ctx.strokeStyle = obj.tipo === "balon" ? "black" : "white";

    ctx.lineWidth = 2;

    ctx.stroke();
    //----------------------------------
    // Número del jugador
    //----------------------------------

    if (obj.tipo !== "balon") {
      ctx.fillStyle = "white";
      ctx.font = "bold 11px Arial";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      ctx.fillText(String(obj.id), x, y);
    }
  }

  function drawTrail(
    ctx,
    history,
    obj,
    videoWidth,
    videoHeight,
    canvasWidth,
    canvasHeight,
  ) {
    if (history.length < 2) return;

    const margin = 20;
    const fieldWidth = canvasWidth - margin * 2;
    const fieldHeight = canvasHeight - margin * 2;

    history.forEach((p, index) => {
      const alpha = (index + 1) / history.length;

      const x = margin + (p.x / videoWidth) * fieldWidth;
      const y = margin + (p.y / videoHeight) * fieldHeight;

      const isLast = index === history.length - 1;

      ctx.beginPath();

      ctx.arc(x, y, isLast ? 5 : 3, 0, Math.PI * 2);

      if (obj.equipo === "team_0") {
        ctx.fillStyle = `rgba(33,150,243,${alpha * 0.65})`;
      } else {
        ctx.fillStyle = `rgba(244,67,54,${alpha * 0.65})`;
      }

      ctx.fill();
    });
  }

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) return;

    canvas.width = canvas.clientWidth;
    canvas.height = canvas.clientHeight;
    console.log(
      "Canvas:",
      canvas.clientWidth,
      canvas.clientHeight,
      canvas.width,
      canvas.height,
    );
    const ctx = canvas.getContext("2d");

    //----------------------------------
    // Limpiar
    //----------------------------------

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    //----------------------------------
    // Dibujar campo
    //----------------------------------

    drawField(ctx, canvas.width, canvas.height);

    //----------------------------------
    // Obtener objetos del frame
    //----------------------------------
    console.log("Frame actual:", currentFrame);
    console.log("Frames disponibles:", Object.keys(framesData).slice(0, 10));
    const objects = framesData[currentFrame];

    if (!objects) return;

    //----------------------------------
    // Dibujar objetos
    //----------------------------------
    console.log(width, height);
    const historyFrames = 18;

    objects.forEach((obj) => {
      const history = [];

      for (
        let f = Math.max(0, currentFrame - historyFrames);
        f <= currentFrame;
        f++
      ) {
        const frame = framesData[f];

        if (!frame) continue;

        const samePlayer = frame.find((p) => p.id === obj.id);

        if (samePlayer) {
          history.push(samePlayer);
        }
      }

      drawTrail(ctx, history, obj, width, height, canvas.width, canvas.height);

      drawObject(
        ctx,
        obj,
        currentFrame,
        frameProgress,
        framesData,
        width,
        height,
        canvas.width,
        canvas.height,
      );
    });
    console.log("videoWidth:", width);
    console.log("videoHeight:", height);
  }, [currentFrame, framesData, height, width, frameProgress]);

  return <canvas ref={canvasRef} className="tacticalCanvas" />;
}
