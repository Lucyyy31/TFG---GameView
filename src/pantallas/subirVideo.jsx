import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/subirVideo.css";

function SubirVideo() {
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState("");

  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState([]);

  const [uploading, setUploading] = useState(false);

  const [errors, setErrors] = useState({});

  const navigate = useNavigate();
  const usuario = JSON.parse(localStorage.getItem("usuario"));
  const [tipoVideo, setTipoVideo] = useState("fifa");

  const addTag = () => {
    const value = tagInput.trim();

    if (!value) return;
    if (tags.includes(value)) return;

    setTags([...tags, value]);
    setTagInput("");
  };

  const removeTag = (tag) => {
    setTags(tags.filter((t) => t !== tag));
  };

  const validate = () => {
    const newErrors = {};

    if (!file) newErrors.file = "Selecciona un vídeo";
    if (!title.trim()) newErrors.title = "Añade un título";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleUpload = async () => {
    if (!validate()) return;

    if (!usuario) {
      navigate("/login");
      return;
    }

    setUploading(true);

    try {
      const formData = new FormData();

      formData.append("file", file);
      formData.append("title", title);
      formData.append("tags", JSON.stringify(tags));
      formData.append("tipo_video", tipoVideo);
      formData.append("id_usuario", usuario.id_usuario);

      const res = await fetch("/api/upload-video", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (data.success) {
        navigate("/bibliotecaVideos");
      }
    } catch (e) {
      console.error(e);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="subir-container">
      <div className="upload-card">
        <div className="upload-header">
          <h1 className="upload-title">
            <span className="material-symbols-outlined">videocam</span>
            <span>Subir vídeo</span>
          </h1>
          <p>Prepara el análisis táctico del partido</p>
        </div>

        <div className="upload-content">
          {/* DROPZONE */}
          <div className={`drop-zone ${errors.file ? "error" : ""}`}>
            <span className="material-symbols-outlined icon">upload</span>

            <h3>{file ? "Vídeo cargado" : "Selecciona o arrastra un vídeo"}</h3>
            <p>MP4 · Máx 2GB</p>

            <input
              type="file"
              accept="video/mp4"
              onChange={(e) => setFile(e.target.files[0])}
            />

            {file && <div className="file-name">{file.name}</div>}
            {errors.file && <div className="error-text">{errors.file}</div>}
          </div>

          {/* FORM */}
          <div className="upload-form">
            {/* TITLE */}
            <div className={`field-video ${errors.title ? "error" : ""}`}>
              <label className="field-video-label">Título del vídeo *</label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ej: Barça vs Madrid"
              />
              {errors.title && (
                <span className="error-text">{errors.title}</span>
              )}
            </div>

            {/* TAGS INPUT */}
            <div className="field-video">
              <label className="field-video-label">Tags</label>

              <div className="tag-input-wrapper">
                <input
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addTag();
                    }
                  }}
                  placeholder="Escribe un tag y pulsa Enter"
                />
                <button type="button" onClick={addTag} className="tag-add-btn">
                  ✔
                </button>
              </div>

              {/* TAGS LIST */}
              <div className="tags-container">
                {tags.map((tag) => (
                  <div key={tag} className="tag-chip">
                    {tag}
                    <button onClick={() => removeTag(tag)}>×</button>
                  </div>
                ))}
              </div>
            </div>
            <div className="field-video">
              <label className="field-video-label">Tipo de vídeo</label>

              <div className="segmented">
                <button
                  className={tipoVideo === "fifa" ? "active" : ""}
                  onClick={() => setTipoVideo("fifa")}
                >
                  FIFA
                </button>

                <button
                  className={tipoVideo === "real" ? "active" : ""}
                  onClick={() => setTipoVideo("real")}
                >
                  REAL
                </button>
              </div>
            </div>

            {/* ACTIONS */}
            <div className="upload-actions">
              <button
                className="c"
                onClick={() => navigate("/bibliotecaVideos")}
                disabled={uploading}
              >
                Cancelar
              </button>

              <button
                className="btn-primary"
                onClick={handleUpload}
                disabled={uploading}
              >
                {uploading ? "Subiendo..." : "Subir"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SubirVideo;
