import { useState } from "react";
import "../styles/recomendacionModal.css";

function Slider({ label, value, setValue, locked, setLocked, color }) {
  const [localValue, setLocalValue] = useState(value);

  return (
    <div className="zona-control">
      <div className="zona-header">
        <span>{label}</span>

        <div className="slider-actions">
          <strong>{localValue}</strong>

          {!locked ? (
            <button className="mini-btn accept" onClick={() => setLocked(true)}>
              OK
            </button>
          ) : (
            <button className="mini-btn edit" onClick={() => setLocked(false)}>
              Editar
            </button>
          )}
        </div>
      </div>

      <input
        className={`zone-slider ${color}`}
        type="range"
        min="0"
        max="100"
        value={localValue}
        disabled={locked}
        onChange={(e) => {
          const v = Number(e.target.value);
          setLocalValue(v);
        }}
        onMouseUp={() => setValue(localValue)}
        onTouchEnd={() => setValue(localValue)}
      />
    </div>
  );
}
export default function RecommendationModal({
  isOpen,
  onClose,
  onApplyRecommendations,
}) {
  const [step, setStep] = useState(1);

  const [enfoque, setEnfoque] = useState("");
  const [control, setControl] = useState("");
  const [situacion, setSituacion] = useState("");
  const [riesgo, setRiesgo] = useState("");

  const [usarZonas, setUsarZonas] = useState(false);

  const [zonas, setZonas] = useState({
    defensa: 33,
    mediocampo: 33,
    ataque: 34,
  });

  const [cantidad, setCantidad] = useState(3);

  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [defensaLocked, setDefensaLocked] = useState(false);
  const [mediocampoLocked, setMediocampoLocked] = useState(false);
  const [ataqueLocked, setAtaqueLocked] = useState(false);

  // =====================
  // RESET
  // =====================
  const resetAll = () => {
    setStep(1);
    setEnfoque("");
    setControl("");
    setSituacion("");
    setRiesgo("");
    setUsarZonas(false);
    setZonas({ defensa: 33, mediocampo: 33, ataque: 34 });
    setCantidad(3);
    setResults([]);
    setErrors({});
  };

  const handleClose = () => {
    resetAll();
    onClose();
  };
  const [errors, setErrors] = useState({});

  const handleNext = () => {
    if (step === 1) {
      const newErrors = {};

      if (!enfoque) newErrors.enfoque = true;
      if (!control) newErrors.control = true;
      if (!situacion) newErrors.situacion = true;
      if (!riesgo) newErrors.riesgo = true;

      if (Object.keys(newErrors).length) {
        setErrors(newErrors);
        return;
      }
    }

    setStep(step + 1);
  };
  const normalizedTotal = zonas.defensa + zonas.mediocampo + zonas.ataque;

  const normalized = {
    defensa:
      normalizedTotal > 0
        ? Math.round((zonas.defensa / normalizedTotal) * 100)
        : 33,

    mediocampo:
      normalizedTotal > 0
        ? Math.round((zonas.mediocampo / normalizedTotal) * 100)
        : 33,

    ataque:
      normalizedTotal > 0
        ? Math.round((zonas.ataque / normalizedTotal) * 100)
        : 34,
  };

  // =====================
  // ZONAS
  // =====================
  const updateZona = (key, value) => {
    setZonas((prev) => ({
      ...prev,
      [key]: Number(value),
    }));
  };

  const totalZonas = zonas.defensa + zonas.mediocampo + zonas.ataque;

  // =====================
  // REQUEST
  // =====================
  const handleRecommend = async () => {
    try {
      setLoading(true);

      const payload = {
        enfoque,
        control,
        situacion,
        riesgo,
        usar_zonas: usarZonas,
        zonas: usarZonas ? zonas : null,
        cantidad,
      };
      const res = await fetch("/api/formations/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      setResults(data);
      setStep(4);
    } catch (err) {
      console.error("Error recomendaciones:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleApply = () => {
    onApplyRecommendations(results);
    handleClose();
  };

  // =====================
  // STEP 1
  // =====================
  const Step1 = () => (
    <div className="step">
      <h3>Perfil táctico</h3>

      <label>Enfoque táctico</label>

      <div className="option-cards">
        <button
          className={`option-card ${enfoque === "Ofensivo" ? "active" : ""}`}
          onClick={() => setEnfoque(enfoque === "Ofensivo" ? "" : "Ofensivo")}
        >
          <span className="material-symbols-outlined option-icon">swords</span>
          <strong>Ofensivo</strong>
          <small>Prioriza la presencia en ataque</small>
        </button>

        <button
          className={`option-card ${enfoque === "Equilibrado" ? "active" : ""}`}
          onClick={() =>
            setEnfoque(enfoque === "Equilibrado" ? "" : "Equilibrado")
          }
        >
          <span className="material-symbols-outlined option-icon">balance</span>
          <strong>Equilibrado</strong>
          <small>Balance entre defensa y ataque</small>
        </button>

        <button
          className={`option-card ${enfoque === "Defensivo" ? "active" : ""}`}
          onClick={() => setEnfoque(enfoque === "Defensivo" ? "" : "Defensivo")}
        >
          <span className="material-symbols-outlined option-icon">shield</span>
          <strong>Defensivo</strong>
          <small>Mayor solidez defensiva</small>
        </button>
      </div>

      {errors.enfoque && (
        <span className="field-error">Selecciona un enfoque táctico</span>
      )}

      <label>Control del juego</label>

      <div className="option-cards">
        <button
          className={`option-card ${control === "Baja" ? "active" : ""}`}
          onClick={() => setControl(control === "Baja" ? "" : "Baja")}
        >
          <span className="material-symbols-outlined option-icon">bolt</span>
          <strong>Baja</strong>
          <small>Juego directo y vertical</small>
        </button>

        <button
          className={`option-card ${control === "Media" ? "active" : ""}`}
          onClick={() => setControl(control === "Media" ? "" : "Media")}
        >
          <span className="material-symbols-outlined option-icon">balance</span>
          <strong>Media</strong>
          <small>Posesión equilibrada</small>
        </button>

        <button
          className={`option-card ${control === "Alta" ? "active" : ""}`}
          onClick={() => setControl(control === "Alta" ? "" : "Alta")}
        >
          <span className="material-symbols-outlined option-icon">
            track_changes
          </span>
          <strong>Alta</strong>
          <small>Control total del partido</small>
        </button>
      </div>

      {errors.control && (
        <span className="field-error">Selecciona un nivel de control</span>
      )}

      <label>Situación del partido</label>

      <div className="option-cards">
        <button
          className={`option-card ${
            situacion === "Necesito marcar" ? "active" : ""
          }`}
          onClick={() =>
            setSituacion(
              situacion === "Necesito marcar" ? "" : "Necesito marcar",
            )
          }
        >
          <span className="material-symbols-outlined option-icon">
            sports_soccer
          </span>
          <strong>Necesito marcar</strong>
          <small>Buscar más presencia ofensiva</small>
        </button>

        <button
          className={`option-card ${
            situacion === "Partido equilibrado" ? "active" : ""
          }`}
          onClick={() =>
            setSituacion(
              situacion === "Partido equilibrado" ? "" : "Partido equilibrado",
            )
          }
        >
          <span className="material-symbols-outlined option-icon">balance</span>
          <strong>Partido equilibrado</strong>
          <small>Balance entre líneas</small>
        </button>

        <button
          className={`option-card ${
            situacion === "Mantener resultado" ? "active" : ""
          }`}
          onClick={() =>
            setSituacion(
              situacion === "Mantener resultado" ? "" : "Mantener resultado",
            )
          }
        >
          <span className="material-symbols-outlined option-icon">shield</span>
          <strong>Mantener resultado</strong>
          <small>Priorizar seguridad defensiva</small>
        </button>
      </div>
      {errors.situacion && (
        <span className="field-error">Selecciona una situación de partido</span>
      )}

      <label>Nivel de riesgo</label>

      <div className="option-cards">
        <button
          className={`option-card ${riesgo === "Bajo" ? "active" : ""}`}
          onClick={() => setRiesgo(riesgo === "Bajo" ? "" : "Bajo")}
        >
          <span className="material-symbols-outlined option-icon">
            check_circle
          </span>
          <strong>Bajo</strong>
          <small>Máxima estabilidad</small>
        </button>

        <button
          className={`option-card ${riesgo === "Medio" ? "active" : ""}`}
          onClick={() => setRiesgo(riesgo === "Medio" ? "" : "Medio")}
        >
          <span className="material-symbols-outlined option-icon">warning</span>
          <strong>Medio</strong>
          <small>Compromiso equilibrado</small>
        </button>

        <button
          className={`option-card ${riesgo === "Alto" ? "active" : ""}`}
          onClick={() => setRiesgo(riesgo === "Alto" ? "" : "Alto")}
        >
          <span className="material-symbols-outlined option-icon">
            priority_high
          </span>
          <strong>Alto</strong>
          <small>Asumir riesgos para ganar ventaja</small>
        </button>
        {errors.riesgo && (
          <span className="field-error">Selecciona un nivel de riesgo</span>
        )}
      </div>
    </div>
  );

  // =====================
  // STEP 2
  // =====================
  const Step2 = () => (
    <div className="step">
      <h3>Distribución</h3>

      <div className="toggle-cards">
        <button
          className={!usarZonas ? "active" : ""}
          onClick={() => setUsarZonas(false)}
        >
          <strong>⚙️ Recomendación automática</strong>
          <small>
            El sistema ajusta la distribución por ti según el perfil táctico
          </small>
        </button>

        <button
          className={usarZonas ? "active" : ""}
          onClick={() => setUsarZonas(true)}
        >
          <strong>🎛 Personalizar distribución</strong>
          <small>Control total sobre defensa, mediocampo y ataque</small>
        </button>
      </div>

      {usarZonas && (
        <div className="zonas-panel">
          <div className="zonas-header">
            <h4>Distribución personalizada</h4>
            <p>
              Ajusta la importancia de cada línea. El sistema normaliza
              automáticamente los valores para que siempre sumen 100%.
            </p>
          </div>

          <div className="zonas-total">
            <span>
              Total ingresado: <strong>{totalZonas}%</strong>
            </span>
          </div>

          {/* SLIDERS */}
          <div className="zonas-sliders">
            <Slider
              label="Defensa"
              value={zonas.defensa}
              setValue={(val) => updateZona("defensa", val)}
              locked={defensaLocked}
              setLocked={setDefensaLocked}
              color="defense"
            />

            <Slider
              label="Mediocampo"
              value={zonas.mediocampo}
              setValue={(val) => updateZona("mediocampo", val)}
              locked={mediocampoLocked}
              setLocked={setMediocampoLocked}
              color="midfield"
            />

            <Slider
              label="Ataque"
              value={zonas.ataque}
              setValue={(val) => updateZona("ataque", val)}
              locked={ataqueLocked}
              setLocked={setAtaqueLocked}
              color="attack"
            />
          </div>
          {/* 🔥 NORMALIZACIÓN CLARA */}
          <div className="normalization-panel">
            <div className="norm-title">
              <h4>Así lo interpreta el sistema</h4>
              <p>Normalización automática de los valores introducidos</p>
            </div>

            <div className="norm-row">
              <span>Defensa</span>
              <div className="norm-bar">
                <div style={{ width: `${normalized.defensa}%` }} />
              </div>
              <strong>{normalized.defensa}%</strong>
            </div>

            <div className="norm-row">
              <span>Mediocampo</span>
              <div className="norm-bar">
                <div style={{ width: `${normalized.mediocampo}%` }} />
              </div>
              <strong>{normalized.mediocampo}%</strong>
            </div>

            <div className="norm-row">
              <span>Ataque</span>
              <div className="norm-bar">
                <div style={{ width: `${normalized.ataque}%` }} />
              </div>
              <strong>{normalized.ataque}%</strong>
            </div>

            <div className="norm-preview">
              <div
                style={{ width: `${normalized.defensa}%` }}
                className="bar defense"
              />
              <div
                style={{ width: `${normalized.mediocampo}%` }}
                className="bar midfield"
              />
              <div
                style={{ width: `${normalized.ataque}%` }}
                className="bar attack"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );

  // =====================
  // STEP 3
  // =====================
  const Step3 = () => (
    <div className="step step-cantidad">
      <h3>Cantidad de recomendaciones</h3>

      <p className="help-text">
        Selecciona cuántas formaciones quieres comparar
      </p>

      <div className="cantidad-grid">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            className={`cantidad-card ${cantidad === n ? "active" : ""}`}
            onClick={() => setCantidad(n)}
          >
            <span className="cantidad-number">{n}</span>
            <small>{n === 1 ? "Mejor opción" : "Opciones"}</small>
          </button>
        ))}
      </div>

      <div className="cantidad-preview">
        Generar <strong>{cantidad}</strong> recomendación
        {cantidad > 1 ? "es" : ""}
      </div>
    </div>
  );

  // =====================
  // STEP 4
  // =====================
  const Step4 = () => (
    <div className="step results">
      <h3>Resultados</h3>

      {results.map((r, i) => (
        <div key={i} className="result-card">
          <div className="result-header">
            <h4>
              #{i + 1} {r.formation.nombre}
            </h4>
            <div className="formation-shape">{r.shape}</div>
            <div className="compatibility-bar">
              <div
                className="compatibility-fill"
                style={{
                  width: `${r.compatibility}%`,
                }}
              />
            </div>

            <span className="compatibility-badge">{r.compatibility}%</span>
            <div className="result-metrics">
              <span>Táctico: {Math.round(r.score_tactico * 100)}%</span>

              {r.score_estructural !== null && (
                <span>
                  Estructural: {Math.round(r.score_estructural * 100)}%
                </span>
              )}
            </div>
          </div>

          <ul>
            {r.reasons.map((x, j) => (
              <li key={j}>{x}</li>
            ))}
          </ul>
          {i === 0 && <div className="best-match">Mejor coincidencia</div>}
        </div>
      ))}
    </div>
  );

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal">
        <div className="modal-header">
          <h2>Recomendador táctico</h2>

          <div className="progress-wrapper">
            <span className="step-counter">Paso {step} de 4</span>

            <div className="progress-container">
              <div
                className="progress-fill"
                style={{
                  width: `${(step / 4) * 100}%`,
                }}
              />
            </div>
          </div>
          <button onClick={handleClose}>✕</button>
        </div>

        <div className="modal-body">
          {step === 1 && <Step1 />}
          {step === 2 && <Step2 />}
          {step === 3 && <Step3 />}
          {step === 4 && <Step4 />}
        </div>

        <div className="modal-footer">
          <button
            onClick={() => setStep(Math.max(1, step - 1))}
            disabled={step === 1 || step === 4}
          >
            Atrás
          </button>
          {step < 3 && (
            <button className="primary" onClick={handleNext}>
              Siguiente
            </button>
          )}
          {step === 3 && (
            <button
              className="primary"
              onClick={handleRecommend}
              disabled={loading}
            >
              {loading
                ? "Analizando formaciones..."
                : "Generar recomendaciones"}
            </button>
          )}
          {step === 4 && (
            <>
              <button onClick={resetAll}>Nueva recomendación</button>

              <button className="primary" onClick={handleApply}>
                Ver recomendaciones generadas
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
