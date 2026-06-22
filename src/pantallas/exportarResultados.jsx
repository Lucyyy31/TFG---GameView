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
  } = location.state || {};

  const [exportType, setExportType] = useState("pdf");

  const [settings, setSettings] = useState({
    format: "pdf",
    imageFormat: "png",
    orientation: "portrait",
    quality: "high",
    filename: "ejercicio-exportado",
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
    let y = 20;

    const addTitle = (text) => {
      doc.setFontSize(18);
      doc.setTextColor(30, 122, 45);
      doc.text(text, margin, y);
      y += 10;
    };

    const addSectionTitle = (text) => {
      doc.setFontSize(12);
      doc.setTextColor(30, 122, 45);
      doc.text(text, margin, y);
      y += 6;
    };

    const addText = (text) => {
      doc.setFontSize(11);
      doc.setTextColor(40, 40, 40);

      const lines = doc.splitTextToSize(text || "-", 170);
      doc.text(lines, margin, y);
      y += lines.length * 5 + 4;
    };

    // ===== TITLE =====
    addTitle(`EJERCICIO: ${ejercicio?.titulo || ""}`);

    // ===== SECTIONS =====
    if (pdfOptions.descripcion) {
      addSectionTitle("Descripción");
      addText(ejercicio?.descripcion);
    }

    if (pdfOptions.objetivos) {
      addSectionTitle("Objetivos");
      addText(ejercicio?.objetivos);
    }

    if (pdfOptions.beneficios) {
      addSectionTitle("Beneficios");
      addText(ejercicio?.beneficios);
    }

    if (pdfOptions.duracion) {
      addSectionTitle("Duración");
      addText(`${ejercicio?.duracion} min`);
    }

    // ===== JUGADORES =====
    addSectionTitle("Jugadores");
    addText(`Total: ${elements.filter((e) => e.type === "player").length}`);

    // ===== ROLES =====
    const roles = elements
      .filter((e) => e.type === "player")
      .reduce((acc, p) => {
        acc[p.subType] = (acc[p.subType] || 0) + 1;
        return acc;
      }, {});

    addSectionTitle("Roles del ejercicio");

    Object.entries(roleCategories).forEach(([category, roleList]) => {
      const filtered = roleList
        .filter((r) => roles[r])
        .map((r) => ({
          short: r,
          name: getRoleName(r),
          count: roles[r],
        }));

      if (filtered.length === 0) return;

      addText(`${category}`);

      filtered.forEach(({ short, name, count }) => {
        addText(`- ${name} (${short}): ${count}`);
      });
    });

    // ===== IMAGEN =====
    if (pitchImage) {
      addSectionTitle("Imagen del ejercicio");

      const img = new Image();
      img.src = pitchImage;

      await new Promise((resolve) => (img.onload = resolve));

      const imgWidth = 170;
      const imgHeight = (img.height * imgWidth) / img.width;

      doc.addImage(pitchImage, "PNG", margin, y, imgWidth, imgHeight);
    }

    doc.save(`${settings.filename}.pdf`);
  };

  const handleImageExport = () => {
    if (!pitchImage) return;

    const link = document.createElement("a");

    link.download = `${settings.filename}.${settings.imageFormat}`;
    link.href = pitchImage;

    link.click();
  };

  const handleExport = () => {
    if (exportType === "pdf") {
      handleDownload();
    } else {
      handleImageExport();
    }
  };

  return (
    <>
      <Header showBack />
      <Sidebar />

      <div className="export-root">
        <div className="export-layout">
          {/* LEFT - PREVIEW */}
          <div className="export-preview">
            <div className="preview-header">
              <h1>Exportar ejercicio</h1>
              <p>Previsualiza cómo se generará el contenido final</p>
            </div>

            <div className="preview-device">
              <div className="device-topbar">
                <span />
                <span />
                <span />
              </div>

              <div className="device-screen">
                {exportType === "pdf" ? (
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
                          <p>{ejercicio?.duracion} min</p>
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

                <button disabled>MP4</button>
              </div>
            </div>

            {/* PDF OPTIONS */}
            {exportType === "pdf" && (
              <div className="glass-card">
                <h3>Contenido PDF</h3>

                <div className="toggle-list">
                  {Object.keys(pdfOptions).map((key) => (
                    <label key={key} className="toggle-item">
                      <input
                        type="checkbox"
                        checked={pdfOptions[key]}
                        onChange={() =>
                          setPdfOptions((prev) => ({
                            ...prev,
                            [key]: !prev[key],
                          }))
                        }
                      />
                      <span>{key}</span>
                    </label>
                  ))}
                </div>

                <div className="row">
                  <div>
                    <p>Orientación</p>
                    <select
                      value={settings.orientation}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          orientation: e.target.value,
                        })
                      }
                    >
                      <option value="portrait">Vertical</option>
                      <option value="landscape">Horizontal</option>
                    </select>
                  </div>

                  <div>
                    <p>Calidad</p>
                    <select
                      value={settings.quality}
                      onChange={(e) =>
                        setSettings({ ...settings, quality: e.target.value })
                      }
                    >
                      <option value="low">Baja</option>
                      <option value="medium">Media</option>
                      <option value="high">Alta</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* IMAGE OPTIONS */}
            {exportType === "image" && (
              <div className="glass-card">
                <h3>Exportación de imagen</h3>

                <div className="row">
                  <select
                    value={settings.imageFormat}
                    onChange={(e) =>
                      setSettings({ ...settings, imageFormat: e.target.value })
                    }
                  >
                    <option value="png">PNG</option>
                    <option value="jpg">JPG</option>
                    <option value="webp">WebP</option>
                  </select>

                  <select
                    value={settings.quality}
                    onChange={(e) =>
                      setSettings({ ...settings, quality: e.target.value })
                    }
                  >
                    <option value="high">Alta</option>
                    <option value="medium">Media</option>
                    <option value="low">Baja</option>
                  </select>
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
