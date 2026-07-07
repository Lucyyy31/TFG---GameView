import "../styles/exportarResultados.css";
import Header from "../componentes/header";
import Sidebar from "../componentes/sidebar";
import { useLocation } from "react-router-dom";
import { useState } from "react";
import jsPDF from "jspdf";
function getRoleName(role) {
  const names = {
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

  return names[role] || role;
}
export default function ExportarResultados() {
  const location = useLocation();
  const roleCategories = {
    PORTERO: ["GK"],
    DEFENSA: ["CB", "LB", "RB", "LWB", "RWB"],
    MEDIOCAMPO: ["CDM", "CM", "LM", "RM", "CAM"],
    ATAQUE: ["LW", "RW", "CF", "ST"],
  };

  const {
    ejercicio = {},
    elements = [],
    lines = [],
    exerciseMaterials = {},
    pitchImage = null,
    video = null,
  } = location.state || {};
  const exportMode = location.state?.mode || "exercise";
  const [exportType, setExportType] = useState(
    exportMode === "video" ? "mp4" : "pdf",
  );
  const metrics = location.state?.metrics || null;

  const [settings, setSettings] = useState({
    imageFormat: "png",
    orientation: "portrait",
    quality: "high",
    filename:
      exportMode === "video"
        ? video?.filename || "video-procesado"
        : "ejercicio-exportado",
  });

  const [pdfOptions, setPdfOptions] = useState({
    imagen: true,
    descripcion: true,
    objetivos: true,
    beneficios: true,
    materiales: true,
    duracion: true,
  });

  const handleDownload = async () => {
    const doc = new jsPDF({
      orientation: settings.orientation,
      unit: "mm",
      format: "a4",
    });

    const margin = 15;
    let y = 0;

    // 👉 DINÁMICO (clave del cambio)
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();

    const boxWidth = pageWidth - margin * 2;

    // ================= HEADER PORTADA =================
    doc.setFillColor(47, 127, 51);
    doc.rect(0, 0, pageWidth, 35, "F");

    doc.setFontSize(18);
    doc.setTextColor(255, 255, 255);
    doc.text(`Ejercicio: ${ejercicio?.titulo || ""}`, margin, 18);

    doc.setFontSize(10);
    doc.text(`Exportado desde GameView Football`, margin, 26);

    y = 45;

    // ================= HELPERS =================
    const addBox = (title, content) => {
      if (!content) content = "-";

      doc.setFillColor(240, 248, 241);
      doc.setDrawColor(47, 127, 51);

      const lines = doc.splitTextToSize(content, boxWidth - 10);
      const boxHeight = lines.length * 5 + 18;

      doc.roundedRect(margin, y, boxWidth, boxHeight, 3, 3, "FD");

      doc.setFontSize(12);
      doc.setTextColor(47, 127, 51);
      doc.text(title, margin + 5, y + 7);

      doc.setFontSize(10);
      doc.setTextColor(40, 40, 40);
      doc.text(lines, margin + 5, y + 14);

      y += boxHeight + 8;
    };

    const addSection = (title) => {
      y += 4;
      doc.setFontSize(14);
      doc.setTextColor(47, 127, 51);
      doc.text(title, margin, y);
      y += 8;
    };

    // ================= CONTENIDO =================

    if (pdfOptions.descripcion) {
      addBox("Descripción", ejercicio?.descripcion);
    }

    if (pdfOptions.objetivos) {
      addBox("Objetivos", ejercicio?.objetivos);
    }

    if (pdfOptions.beneficios) {
      addBox("Beneficios", ejercicio?.beneficios);
    }

    if (pdfOptions.duracion) {
      addBox("Duración", `${ejercicio?.duracion_min} min`);
    }

    // ================= JUGADORES =================
    addSection("Jugadores");

    addBox(
      "Total jugadores",
      `${elements.filter((e) => e.type === "player").length}`,
    );

    // ================= ROLES =================
    const roles = elements
      .filter((e) => e.type === "player")
      .reduce((acc, p) => {
        acc[p.subType] = (acc[p.subType] || 0) + 1;
        return acc;
      }, {});

    addSection("Distribución de roles");

    Object.entries(roleCategories).forEach(([category, roleList]) => {
      const filtered = roleList
        .filter((r) => roles[r])
        .map((r) => ({
          short: r,
          name: getRoleName(r),
          count: roles[r],
        }));

      if (filtered.length === 0) return;

      addBox(
        category,
        filtered.map((r) => `${r.name} (${r.short}): ${r.count}`).join("\n"),
      );
    });

    // ================= IMAGEN =================
    if (pitchImage) {
      addSection("Campo de juego");

      const img = new Image();
      img.src = pitchImage;

      await new Promise((resolve) => (img.onload = resolve));

      const imgWidth = boxWidth;
      const imgHeight = (img.height * imgWidth) / img.width;

      doc.addImage(pitchImage, "PNG", margin, y, imgWidth, imgHeight);
      y += imgHeight + 10;
    }

    // ================= FOOTER DINÁMICO =================
    doc.setFontSize(9);
    doc.setTextColor(120, 120, 120);

    doc.text(
      "Generado automáticamente por GameView Football",
      margin,
      pageHeight - 10,
    );

    doc.save(`${settings.filename}.pdf`);
  };

  const handleImageExport = () => {
    if (!pitchImage) return;

    const img = new Image();

    img.onload = () => {
      const canvas = document.createElement("canvas");

      canvas.width = img.width;
      canvas.height = img.height;

      const ctx = canvas.getContext("2d");

      ctx.drawImage(img, 0, 0);

      const qualityMap = {
        high: 1,
        medium: 0.8,
        low: 0.6,
      };

      const mimeMap = {
        png: "image/png",
        jpg: "image/jpeg",
        webp: "image/webp",
      };

      const dataUrl = canvas.toDataURL(
        mimeMap[settings.imageFormat],
        qualityMap[settings.quality],
      );

      const link = document.createElement("a");

      link.download = `${settings.filename}.${settings.imageFormat}`;

      link.href = dataUrl;

      link.click();
    };

    img.src = pitchImage;
  };
  const handleVideoDownload = () => {
    if (!video) return;

    const link = document.createElement("a");

    link.href = video.ruta;

    link.download = `${settings.filename}.mp4`;

    document.body.appendChild(link);

    link.click();

    document.body.removeChild(link);
  };
  const handleMetricsPDF = async () => {};
  const handleExport = () => {
    if (exportType === "pdf") {
      handleDownload();
    } else if (exportType === "image") {
      handleImageExport();
    } else if (exportType === "metrics") {
      return handleMetricsPDF();
    } else {
      handleVideoDownload();
    }
  };
  function formatTime(seconds) {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);

    return [h, m, s].map((v) => v.toString().padStart(2, "0")).join(":");
  }
  console.log("location.state =", location.state);
  console.log("video =", video);
  console.log("video.ruta =", video?.ruta);
  return (
    <>
      <div className="export-root">
        <div className="export-layout">
          {/* LEFT - PREVIEW */}
          <div className="export-preview">
            <div className="preview-header">
              {exportMode === "exercise"
                ? "Exportar ejercicio"
                : exportMode === "video"
                  ? "Exportar vídeo"
                  : "Exportar métricas"}
              <p>
                {exportMode === "exercise"
                  ? "Previsualiza cómo se generará el documento."
                  : exportMode === "video"
                    ? "El vídeo procesado está listo para descargarse."
                    : "Exportación del informe táctico en PDF."}
              </p>
            </div>

            <div className="preview-device">
              <div className="device-topbar">
                <span />
                <span />
                <span />
              </div>

              <div className="device-screen">
                {exportMode === "video" ? (
                  <div className="video-preview">
                    <video
                      controls
                      className="video-preview-player"
                      src={video.ruta}
                    />
                    <div className="video-info">
                      <h3>{video?.filename}</h3>

                      <p>Vídeo procesado listo para descargar.</p>
                    </div>
                  </div>
                ) : exportType === "pdf" ? (
                  <div className="pdf-preview">
                    <div className="pdf-cover">
                      <h2>{ejercicio?.titulo}</h2>

                      <span className="pdf-badge">{ejercicio?.tipo}</span>
                    </div>

                    {pitchImage && (
                      <img
                        src={pitchImage}
                        alt="Campo"
                        className="pdf-preview-pitch"
                      />
                    )}

                    <div className="pdf-info-grid">
                      {pdfOptions.descripcion && (
                        <div className="info-card">
                          <h4>Descripción</h4>
                          <p>{ejercicio?.descripcion}</p>
                        </div>
                      )}

                      {pdfOptions.objetivos && (
                        <div className="info-card">
                          <h4>Objetivos</h4>
                          <p>{ejercicio?.objetivos}</p>
                        </div>
                      )}

                      {pdfOptions.beneficios && (
                        <div className="info-card">
                          <h4>Beneficios</h4>
                          <p>{ejercicio?.beneficios}</p>
                        </div>
                      )}

                      {pdfOptions.duracion && (
                        <div className="info-card">
                          <h4>Duración</h4>
                          <p>{ejercicio?.duracion_min} min</p>
                        </div>
                      )}
                    </div>

                    {pdfOptions.materiales && (
                      <div className="materials-preview">
                        <div>⚽ {exerciseMaterials.ball}</div>
                        <div>🥅 {exerciseMaterials.goal}</div>
                        <div>🟠 {exerciseMaterials.cone}</div>
                        <div>🟣 {exerciseMaterials.hurdle}</div>
                      </div>
                    )}
                  </div>
                ) : exportType === "metrics" ? (
                  <div className="pdf-preview">
                    <div className="pdf-cover">
                      <h2>{metrics.video.nombre_archivo}</h2>

                      <span className="pdf-badge">Informe táctico</span>
                    </div>

                    <div className="info-card">
                      <h4>Equipos analizados</h4>

                      <p>2 equipos</p>
                    </div>

                    <div className="info-card">
                      <h4>Métricas</h4>

                      <p>
                        Anchura
                        <br />
                        Profundidad
                        <br />
                        Superficie
                        <br />
                        Distancia
                        <br />
                        Compacidad
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="image-preview-card">
                    <div className="image-preview-header">
                      <span className="material-symbols-outlined">image</span>

                      <div>
                        <h3>{ejercicio?.titulo || "Ejercicio"}</h3>
                        <p>Exportación en imagen</p>
                      </div>
                    </div>

                    {pitchImage ? (
                      <img
                        src={pitchImage}
                        alt="preview"
                        className="image-preview-img"
                      />
                    ) : (
                      <div className="preview-placeholder">
                        No hay imagen disponible
                      </div>
                    )}

                    <div className="image-preview-footer">
                      <span>
                        👥 {elements.filter((e) => e.type === "player").length}
                      </span>

                      <span>📏 {lines.length}</span>

                      <span>⚽ {exerciseMaterials.ball}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="filename-box">
              <label>Nombre del archivo</label>
              <input
                value={settings.filename}
                onChange={(e) =>
                  setSettings({ ...settings, filename: e.target.value })
                }
              />
            </div>
          </div>

          {/* RIGHT - SETTINGS */}
          <div className="export-settings">
            {/* TYPE SELECTOR */}
            <div className="glass-card">
              <h3>Método de exportación</h3>

              <div className="segmented">
                {exportMode === "exercise" ? (
                  <>
                    <button
                      className={
                        exportType === "pdf" || exportType === "metrics"
                          ? "active"
                          : ""
                      }
                      onClick={() => setExportType("pdf")}
                    >
                      PDF
                    </button>

                    <button
                      className={exportType === "image" ? "active" : ""}
                      onClick={() => setExportType("image")}
                    >
                      Imagen
                    </button>

                    <button disabled>MP4</button>
                  </>
                ) : (
                  <button className="active">MP4</button>
                )}
              </div>
            </div>
            {/* PDF OPTIONS */}
            {exportMode === "exercise" && exportType === "pdf" && (
              <div className="glass-card pdf-options-card">
                <h3>Contenido del PDF</h3>

                <div className="pdf-toggle-grid">
                  {Object.entries(pdfOptions).map(([key, value]) => (
                    <label
                      key={key}
                      className={`pdf-toggle ${value ? "active" : ""}`}
                    >
                      <input
                        type="checkbox"
                        checked={value}
                        onChange={() =>
                          setPdfOptions((prev) => ({
                            ...prev,
                            [key]: !prev[key],
                          }))
                        }
                      />

                      <div className="toggle-content">
                        <span className="material-symbols-outlined">
                          {key === "imagen" && "image"}
                          {key === "descripcion" && "description"}
                          {key === "objetivos" && "flag"}
                          {key === "beneficios" && "emoji_events"}
                          {key === "materiales" && "sports_soccer"}
                          {key === "duracion" && "schedule"}
                        </span>

                        <span className="toggle-text">
                          {key.charAt(0).toUpperCase() + key.slice(1)}
                        </span>
                      </div>

                      <div className="toggle-dot" />
                    </label>
                  ))}
                </div>

                <div className="pdf-settings-row">
                  <div className="setting-box">
                    <label>Orientación</label>
                    <div className="segmented">
                      <button
                        className={
                          settings.orientation === "portrait" ? "active" : ""
                        }
                        onClick={() =>
                          setSettings({ ...settings, orientation: "portrait" })
                        }
                      >
                        Vertical
                      </button>
                      <button
                        className={
                          settings.orientation === "landscape" ? "active" : ""
                        }
                        onClick={() =>
                          setSettings({ ...settings, orientation: "landscape" })
                        }
                      >
                        Horizontal
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
            {/* IMAGE OPTIONS */}
            {exportMode === "exercise" && exportType === "image" && (
              <div className="glass-card">
                <h3>Exportación de imagen</h3>

                <div className="row">
                  <div className="setting-box">
                    <label>Formato</label>

                    <div className="segmented">
                      <button
                        className={
                          settings.imageFormat === "png" ? "active" : ""
                        }
                        onClick={() =>
                          setSettings({
                            ...settings,
                            imageFormat: "png",
                          })
                        }
                      >
                        PNG
                      </button>

                      <button
                        className={
                          settings.imageFormat === "jpg" ? "active" : ""
                        }
                        onClick={() =>
                          setSettings({
                            ...settings,
                            imageFormat: "jpg",
                          })
                        }
                      >
                        JPG
                      </button>

                      <button
                        className={
                          settings.imageFormat === "webp" ? "active" : ""
                        }
                        onClick={() =>
                          setSettings({
                            ...settings,
                            imageFormat: "webp",
                          })
                        }
                      >
                        WebP
                      </button>
                    </div>
                  </div>
                  {settings.imageFormat !== "png" && (
                    <div className="setting-box">
                      <label>Calidad</label>

                      <div className="segmented">
                        <button
                          className={settings.quality === "low" ? "active" : ""}
                          onClick={() =>
                            setSettings({
                              ...settings,
                              quality: "low",
                            })
                          }
                        >
                          Baja
                        </button>

                        <button
                          className={
                            settings.quality === "medium" ? "active" : ""
                          }
                          onClick={() =>
                            setSettings({
                              ...settings,
                              quality: "medium",
                            })
                          }
                        >
                          Media
                        </button>

                        <button
                          className={
                            settings.quality === "high" ? "active" : ""
                          }
                          onClick={() =>
                            setSettings({
                              ...settings,
                              quality: "high",
                            })
                          }
                        >
                          Alta
                        </button>
                      </div>
                    </div>
                  )}
                  <p className="setting-description">
                    {settings.imageFormat === "png" &&
                      "PNG conserva la máxima calidad y transparencia."}

                    {settings.imageFormat === "jpg" &&
                      "JPG genera archivos más ligeros. La calidad influye en el tamaño."}

                    {settings.imageFormat === "webp" &&
                      "WebP ofrece la mejor relación entre calidad y tamaño."}
                  </p>
                </div>
              </div>
            )}
            {exportMode === "video" && (
              <div className="glass-card">
                <h3>Exportación de vídeo</h3>

                <div className="video-export-info">
                  <span className="material-symbols-outlined">movie</span>

                  <div>
                    <strong>{video?.nombre}</strong>

                    <p>Vídeo procesado listo para descargar.</p>

                    <p>
                      <strong>FPS:</strong> {video?.fps}
                    </p>

                    <p>
                      <strong>Duración:</strong>{" "}
                      {formatTime(video?.duracion || 0)}
                    </p>
                  </div>
                </div>
              </div>
            )}
            {/* ACTIONS */}
            <div className="action-card">
              <button className="primary-action" onClick={handleExport}>
                Descargar
              </button>

              <button className="secondary-action">Compartir</button>

              <button className="secondary-action">Enviar por email</button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
