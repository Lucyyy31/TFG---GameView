export default function CampoEntrenamiento({
  large,
  pitchRef,

  handleMouseDown,
  handleMouseMove,
  handleMouseUp,

  lines,
  elements,

  selectedLine,
  selectedPlayer,
  selectedMaterial,

  startDrag,
  deleteElement,

  setSelectedPlayer,
  setSelectedMaterial,

  getMaterialIcon,
}) {
  return (
    <div
      className={`pitch ${large ? "large" : ""}`}
      ref={pitchRef}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
    >
      {/* TODO aquí pegas exactamente
               todo el contenido que ahora tienes
               dentro del div.pitch */}
    </div>
  );
}
