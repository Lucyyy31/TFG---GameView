import { useEffect, useRef, useState } from "react";

const FIELD_WIDTH = 105;
const FIELD_HEIGHT = 68;

export default function Heatmap({ idVideo }) {
  const canvasRef = useRef(null);
  const wrapperRef = useRef(null);

  const [canvasSize, setCanvasSize] = useState({
    width: 0,
    height: 0,
  });

  const [points, setPoints] = useState([]);

  useEffect(() => {
    fetch(`/api/video/${idVideo}/heatmap`)
      .then((r) => r.json())
      .then((data) => {
        if (!data.success) return;

        setPoints(data.positions);
      });
  }, [idVideo]);

  useEffect(() => {
    function resize() {
      if (!wrapperRef.current) return;

      setCanvasSize({
        width: wrapperRef.current.clientWidth,
        height: wrapperRef.current.clientHeight,
      });
    }

    resize();

    window.addEventListener("resize", resize);

    return () => window.removeEventListener("resize", resize);
  }, []);
  function drawHeatPoint(ctx, x, y) {
    const radius = 18;

    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);

    gradient.addColorStop(0, "rgba(255,0,0,0.30)");
    gradient.addColorStop(1, "rgba(255,0,0,0)");

    ctx.fillStyle = gradient;

    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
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

  useEffect(() => {
    if (canvasSize.width === 0) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    drawField(ctx, canvasSize.width, canvasSize.height);

    const scaleX = canvasSize.width / FIELD_WIDTH;
    const scaleY = canvasSize.height / FIELD_HEIGHT;

    points.forEach((p) => {
      drawHeatPoint(ctx, p.x * scaleX, p.y * scaleY);
    });
  }, [points, canvasSize]);

  return (
    <div
      ref={wrapperRef}
      style={{
        width: "100%",
        height: "100%",
      }}
    >
      <canvas
        ref={canvasRef}
        width={canvasSize.width}
        height={canvasSize.height}
      />
    </div>
  );
}
