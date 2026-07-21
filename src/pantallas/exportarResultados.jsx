import "../styles/exportarResultados.css";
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
    exportMode === "video"
      ? "mp4"
      : exportMode === "metrics"
        ? "metrics"
        : "pdf",
  );
  const metrics = location.state?.metrics || null;

  const [settings, setSettings] = useState({
    imageFormat: "png",
    orientation: "portrait",
    quality: "high",
    filename:
      exportMode === "exercise"
        ? "ejercicio-exportado"
        : exportMode === "video"
          ? video?.nombre || "video-procesado"
          : metrics?.video?.nombre_archivo || "informe-metricas",
  });

  const [pdfOptions, setPdfOptions] = useState({
    imagen: true,
    descripcion: true,
    objetivos: true,
    beneficios: true,
    materiales: true,
    duracion: true,
    jugadores: true,
    roles: true,
  });
  const [metricPdfOptions, setMetricPdfOptions] = useState({
    resumen: true,
    graficos: true,
    fases: true,
    anchura: true,
    profundidad: true,
    superficie: true,
    distancia: true,
    compacidad: true,
  });

  const metricList = [
    {
      option: "anchura",
      label: "Anchura",
      key: "anchura_media",
      unit: " px",
      decimals: 1,
    },
    {
      option: "profundidad",
      label: "Profundidad",
      key: "profundidad_media",
      unit: " px",
      decimals: 1,
    },
    {
      option: "superficie",
      label: "Superficie",
      key: "superficie_media",
      unit: " px²",
      decimals: 0,
    },
    {
      option: "distancia",
      label: "Distancia",
      key: "distancia_media",
      unit: " px",
      decimals: 1,
    },
    {
      option: "compacidad",
      label: "Compacidad",
      key: "compacidad_media",
      unit: "",
      decimals: 2,
    },
  ];

  const handleDownload = async () => {
    const doc = new jsPDF({
      orientation: settings.orientation,
      unit: "mm",
      format: "a4",
    });

    const margin = 15;
    let y = 0;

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
      if (y > pageHeight - 40) {
        doc.addPage();
        y = 20;
      }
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
    if (pdfOptions.materiales) {
      addBox(
        "Material utilizado",
        `
Balones: ${exerciseMaterials.ball}
Porterías: ${exerciseMaterials.goal}
Conos: ${exerciseMaterials.cone}
Vallas: ${exerciseMaterials.hurdle}
`,
      );
    }

    // ================= JUGADORES =================
    if (pdfOptions.jugadores) {
      addSection("Jugadores");

      addBox(
        "Total jugadores",
        `${elements.filter((e) => e.type === "player").length}`,
      );

      addBox(
        "Materiales totales",
        `${elements.filter((e) => e.type === "material").length}`,
      );
    }
    // ================= ROLES =================
    const roles = elements
      .filter((e) => e.type === "player")
      .reduce((acc, p) => {
        acc[p.subType] = (acc[p.subType] || 0) + 1;
        return acc;
      }, {});

    if (pdfOptions.roles) {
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
    }

    // ================= IMAGEN =================
    if (pdfOptions.imagen && pitchImage) {
      addSection("Campo de juego");

      const img = new Image();
      img.src = pitchImage;

      await new Promise((resolve) => (img.onload = resolve));

      const imgWidth = boxWidth;
      const imgHeight = (img.height * imgWidth) / img.width;
      if (y + imgHeight > pageHeight - 20) {
        doc.addPage();
        y = 20;
      }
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
  const handleMetricsPDF = async () => {
    if (!metrics) return;

    const doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    });

    const margin = 15;
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();

    let y = 0;

    // =======================
    // CABECERA
    // =======================
    doc.setFillColor(47, 127, 51);
    doc.rect(0, 0, pageWidth, 35, "F");

    doc.setFontSize(20);
    doc.setTextColor(255, 255, 255);
    doc.text("Informe de métricas tácticas", margin, 18);

    doc.setFontSize(10);
    doc.text("Generado desde GameView Football", margin, 27);

    y = 48;

    // =======================
    // DATOS DEL VÍDEO
    // =======================
    doc.setTextColor(0, 0, 0);

    doc.setFontSize(15);
    doc.text("Información del vídeo", margin, y);

    y += 8;

    doc.setFontSize(11);

    doc.text(`Nombre: ${metrics.video.nombre_archivo}`, margin, y);

    y += 7;

    doc.text(`Equipos analizados: 2`, margin, y);

    y += 12;

    // =======================
    // GRÁFICAS
    // =======================
    if (metricPdfOptions.graficos) {
      if (metrics.chartsImage) {
        const img = new Image();

        img.src = metrics.chartsImage;

        await new Promise((resolve) => {
          img.onload = resolve;
        });

        const imgWidth = 180;
        const imgHeight = (img.height * imgWidth) / img.width;

        doc.setFontSize(15);
        doc.text("Comparativa gráfica", margin, y);

        y += 6;
        if (y + imgHeight > pageHeight - 20) {
          doc.addPage();
          y = 20;
        }
        doc.addImage(
          metrics.chartsImage,
          "PNG",
          margin,
          y,
          imgWidth,
          imgHeight,
        );

        y += imgHeight + 12;
      }

      // Si la imagen ocupa demasiado,
      // comenzar una página nueva.

      if (y > 220) {
        doc.addPage();
        y = 20;
      }
    }
    // =======================
    // TABLA
    // =======================
    doc.setFontSize(15);
    if (metricPdfOptions.resumen) {
      doc.text("Resumen de métricas", margin, y);

      y += 10;

      doc.setFontSize(11);

      doc.text("Métrica", 15, y);
      doc.text("Equipo 0", 70, y);
      doc.text("Equipo 1", 100, y);
      doc.text("Superior", 135, y);

      y += 4;

      doc.line(15, y, 195, y);

      y += 6;

      metricList
        .filter((metric) => metricPdfOptions[metric.option])
        .forEach((metric) => {
          const data = metrics?.comparisonData?.find(
            (m) => m.metric === metric.label,
          );

          if (!data) return;

          doc.text(metric.label, 15, y);
          doc.text(data.value0.toString(), 70, y);
          doc.text(data.value1.toString(), 100, y);
          doc.text(data.winner, 135, y);

          y += 8;
        });

      y += 5;
    }
    // =======================
    // FASES
    // =======================
    if (metricPdfOptions.fases) {
      doc.setFontSize(15);

      doc.text("Fases predominantes", margin, y);

      y += 10;

      doc.setFontSize(11);

      doc.text(`Equipo 0: ${metrics.team0.tipo_fase_predominante}`, margin, y);

      y += 8;

      doc.text(`Equipo 1: ${metrics.team1.tipo_fase_predominante}`, margin, y);

      y += 15;
    }
    // =======================
    // CONCLUSIÓN AUTOMÁTICA
    // =======================
    const winners = filteredMetrics.reduce(
      (acc, item) => {
        if (item.winner === "Equipo 0") acc.team0++;
        else if (item.winner === "Equipo 1") acc.team1++;

        return acc;
      },
      {
        team0: 0,
        team1: 0,
      },
    );

    let conclusion = "";

    if (winners.team0 > winners.team1) {
      conclusion =
        "El Equipo 0 presenta un mejor rendimiento táctico global al obtener mejores resultados en la mayoría de las métricas analizadas.";
    } else if (winners.team1 > winners.team0) {
      conclusion =
        "El Equipo 1 presenta un mejor rendimiento táctico global al obtener mejores resultados en la mayoría de las métricas analizadas.";
    } else {
      conclusion =
        "Ambos equipos presentan un rendimiento táctico muy equilibrado según las métricas calculadas.";
    }

    doc.setFontSize(15);

    doc.text("Conclusión", margin, y);

    y += 8;

    doc.setFontSize(11);

    const lines = doc.splitTextToSize(conclusion, 175);

    doc.text(lines, margin, y);

    // =======================
    // FOOTER
    // =======================
    doc.setFontSize(9);

    doc.setTextColor(120);

    doc.text(
      "Informe generado automáticamente por GameView Football",
      margin,
      pageHeight - 10,
    );

    doc.save(`${settings.filename}.pdf`);
  };
  const filteredMetrics = metrics
    ? metricList
        .filter((metric) => metricPdfOptions[metric.option])
        .map((metric) =>
          metrics.comparisonData?.find((m) => m.metric === metric.label),
        )
        .filter(Boolean)
    : [];
  const handleExport = () => {
    switch (exportMode) {
      case "exercise":
        if (exportType === "pdf") return handleDownload();

        return handleImageExport();

      case "video":
        return handleVideoDownload();

      case "metrics":
        return handleMetricsPDF();

      default:
        return;
    }
  };

  const metricInfo = {
    resumen: {
      label: "Resumen",
      icon: "table_chart",
    },
    graficos: {
      label: "Gráficas",
      icon: "bar_chart",
    },
    fases: {
      label: "Fases predominantes",
      icon: "timeline",
    },
    anchura: {
      label: "Anchura",
      icon: "width",
    },
    profundidad: {
      label: "Profundidad",
      icon: "height",
    },
    superficie: {
      label: "Superficie",
      icon: "crop_square",
    },
    distancia: {
      label: "Distancia",
      icon: "straighten",
    },
    compacidad: {
      label: "Compacidad",
      icon: "compress",
    },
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
              <h1>
                {exportMode === "exercise"
                  ? "Exportar ejercicio"
                  : exportMode === "video"
                    ? "Exportar vídeo"
                    : "Exportar métricas"}
              </h1>

              <p>
                {exportMode === "exercise"
                  ? "Previsualiza cómo se generará el documento."
                  : exportMode === "video"
                    ? "El vídeo procesado está listo para descargarse."
                    : "Exportación del informe táctico en PDF."}
              </p>
            </div>

            <div className="preview-card">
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

                    {pdfOptions.imagen && pitchImage && (
                      <img
                        src={pitchImage}
                        alt="Campo"
                        className="pdf-preview-pitch"
                      />
                    )}

                    <div className="pdf-info-grid">
                      {pdfOptions.descripcion && (
                        <div className="info-card">
                          <span className="material-symbols-outlined">
                            description
                          </span>

                          <div>
                            <h4>Descripción</h4>
                            <p>{ejercicio?.descripcion}</p>
                          </div>
                        </div>
                      )}

                      {pdfOptions.objetivos && (
                        <div className="info-card">
                          <span className="material-symbols-outlined">
                            flag
                          </span>

                          <div>
                            <h4>Objetivos</h4>
                            <p>{ejercicio?.objetivos}</p>
                          </div>
                        </div>
                      )}

                      {pdfOptions.beneficios && (
                        <div className="info-card">
                          <span className="material-symbols-outlined">
                            emoji_events
                          </span>

                          <div>
                            <h4>Beneficios</h4>
                            <p>{ejercicio?.beneficios}</p>
                          </div>
                        </div>
                      )}

                      {pdfOptions.duracion && (
                        <div className="info-card">
                          <span className="material-symbols-outlined">
                            schedule
                          </span>

                          <div>
                            <h4>Duración</h4>
                            <p>{ejercicio?.duracion_min}</p>
                          </div>
                        </div>
                      )}
                      {pdfOptions.jugadores && (
                        <div className="info-card">
                          <span className="material-symbols-outlined">
                            groups
                          </span>

                          <div>
                            <h4>Jugadores</h4>
                            <p>
                              {
                                elements.filter((e) => e.type === "player")
                                  .length
                              }{" "}
                              jugadores
                            </p>
                          </div>
                        </div>
                      )}

                      {pdfOptions.roles && (
                        <div className="info-card">
                          <span className="material-symbols-outlined">
                            sports
                          </span>

                          <div>
                            <h4>Roles</h4>
                            <p>Distribución por posiciones</p>
                          </div>
                        </div>
                      )}
                    </div>

                    {pdfOptions.materiales && (
                      <div className="materials-preview">
                        <div>
                          <span className="material-symbols-outlined">
                            sports_soccer
                          </span>
                          {exerciseMaterials.ball}
                        </div>

                        <div>
                          <span className="material-symbols-outlined">
                            rectangle
                          </span>
                          {exerciseMaterials.goal}
                        </div>

                        <div>
                          <span className="material-symbols-outlined">
                            arrow_drop_up
                          </span>
                          {exerciseMaterials.cone}
                        </div>

                        <div>
                          <span className="material-symbols-outlined">
                            fence
                          </span>
                          {exerciseMaterials.hurdle}
                        </div>
                      </div>
                    )}
                  </div>
                ) : exportType === "metrics" ? (
                  <div className="pdf-preview">
                    <div className="pdf-cover">
                      <h2>
                        {metrics?.video?.nombre_archivo || "Informe táctico"}
                      </h2>

                      <span className="pdf-badge">Informe táctico</span>
                    </div>

                    {metricList
                      .filter((metric) => metricPdfOptions[metric.option])
                      .map((metric) => {
                        const item = metrics.comparisonData.find(
                          (m) => m.metric === metric.label,
                        );

                        if (!item) return null;

                        return (
                          <div className="info-card" key={item.metric}>
                            <h4>{item.metric}</h4>

                            <p>
                              Equipo superior:
                              <strong>{item.winner}</strong>
                              <br />
                              Diferencia:
                              {item.difference}
                            </p>
                          </div>
                        );
                      })}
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
                        <span className="material-symbols-outlined">
                          groups
                        </span>
                        {elements.filter((e) => e.type === "player").length}
                      </span>

                      <span>
                        <span className="material-symbols-outlined">
                          timeline
                        </span>
                        {lines.length}
                      </span>

                      <span>
                        <span className="material-symbols-outlined">
                          sports_soccer
                        </span>
                        {exerciseMaterials.ball}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="filename-box">
              <label>
                <span className="material-symbols-outlined">
                  drive_file_rename_outline
                </span>
                Nombre del archivo
              </label>

              <div className="filename-input-row">
                <input
                  value={settings.filename}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      filename: e.target.value,
                    })
                  }
                />

                <button
                  className="filename-btn clear"
                  onClick={() =>
                    setSettings({
                      ...settings,
                      filename: "",
                    })
                  }
                >
                  <span className="material-symbols-outlined">close</span>
                </button>

                <button
                  className="filename-btn accept"
                  onClick={() => {
                    // simplemente confirmar el nombre
                  }}
                >
                  <span className="material-symbols-outlined">check</span>
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT - SETTINGS */}
          <div className="export-settings">
            {/* TYPE SELECTOR */}
            <div className="glass-card">
              <h3>
                <span className="material-symbols-outlined">save</span>
                Método de exportación
              </h3>

              <div className="segmented">
                {exportMode === "exercise" && (
                  <>
                    <button
                      className={exportType === "pdf" ? "active" : ""}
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
                  </>
                )}

                {exportMode === "video" && (
                  <button className="active">MP4</button>
                )}

                {exportMode === "metrics" && (
                  <button className="active">PDF</button>
                )}
              </div>
            </div>
            {/* PDF OPTIONS */}
            {exportMode === "exercise" && exportType === "pdf" && (
              <div className="glass-card pdf-options-card">
                <h3>
                  <span className="material-symbols-outlined">
                    picture_as_pdf
                  </span>
                  Contenido del PDF
                </h3>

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
                          {key === "jugadores" && "groups"}
                          {key === "roles" && "sports"}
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
            {/* PDF OPTIONS */}
            {exportMode === "metrics" && (
              <div className="glass-card pdf-options-card">
                <h3>
                  <span className="material-symbols-outlined">
                    picture_as_pdf
                  </span>
                  Contenido del informe
                </h3>

                <div className="pdf-toggle-grid">
                  {Object.entries(metricPdfOptions).map(([key, value]) => (
                    <label
                      key={key}
                      className={`pdf-toggle ${value ? "active" : ""}`}
                    >
                      <input
                        type="checkbox"
                        checked={value}
                        onChange={() =>
                          setMetricPdfOptions((prev) => ({
                            ...prev,
                            [key]: !prev[key],
                          }))
                        }
                      />

                      <div className="toggle-content">
                        <span className="material-symbols-outlined">
                          {metricInfo[key].icon}
                        </span>

                        <span className="toggle-text">
                          {metricInfo[key].label}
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
                <h3>
                  <span className="material-symbols-outlined">image</span>
                  Exportación de imagen
                </h3>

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
                <h3>
                  <span className="material-symbols-outlined">movie</span>
                  Exportación de vídeo
                </h3>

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
                <span className="material-symbols-outlined">download</span>
                Descargar
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
