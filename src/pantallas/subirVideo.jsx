import { useState } from "react";
import { useNavigate } from "react-router-dom";

import "../styles/subirVideo.css";

import Header from "../componentes/header";
import Sidebar from "../componentes/sidebar";

function SubirVideo() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleUpload = async () => {
    if (!file) {
      alert("Selecciona un vídeo");
      return;
    }

    try {
      setLoading(true);

      const formData = new FormData();

      formData.append("file", file);

      const response = await fetch("http://localhost:8000/upload-video", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      console.log(data);

      alert("Vídeo procesado correctamente");

      navigate("/dashboard");
    } catch (error) {
      console.error(error);
      alert("Error al subir el vídeo");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="subir-container">
      <Header />
      <Sidebar />

      <main className="subir-main">
        <div className="card-upload">
          <div className="upload-header">
            <h1>Upload Match Video</h1>
            <p>Sube tu vídeo para análisis</p>
          </div>

          <div className="upload-content">
            <div className="drop-zone">
              <span className="material-symbols-outlined icon">
                cloud_upload
              </span>

              <h3>Selecciona tu vídeo</h3>
              <p>Máx: 2GB (MP4)</p>

              <input
                type="file"
                accept=".mp4"
                onChange={(e) => setFile(e.target.files[0])}
              />

              {file && <p className="file-name">{file.name}</p>}
            </div>

            <div className="form">
              <div>
                <label>Título del partido</label>
                <input type="text" placeholder="Ej: Final Barça vs Madrid" />
              </div>

              <div>
                <label>Tags</label>
                <input type="text" placeholder="Añadir tags" />
              </div>

              <button className="btn-secondary">Ajustes avanzados</button>
            </div>
          </div>

          <div className="upload-footer">
            <span>{loading ? "Procesando vídeo..." : "Procesamiento"}</span>

            <div className="actions">
              <button className="cancel" onClick={() => navigate("/dashboard")}>
                Cancelar
              </button>

              <button
                className="submit"
                onClick={handleUpload}
                disabled={loading}
              >
                {loading ? "Procesando..." : "Subir vídeo"}
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default SubirVideo;
