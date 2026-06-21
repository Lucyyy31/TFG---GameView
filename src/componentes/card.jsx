export function Card({ title, value }) {
  return (
    <div className="card">
      <p>{title}</p>
      <h2>{value}</h2>
    </div>
  );
}

export function CardButton({ title = "Subir vídeo", onClick }) {
  return (
    <button className="card card-button" onClick={onClick}>
      <p>{title}</p>
    </button>
  );
}
