from utils.video_utils import read_video, save_video
from trackers.tracker import Tracker
from metrics.team_metrics import TeamMetrics

from homography import HomographyTransformer
from auto_homography import AutoHomography
from field_drawer import FieldDrawer
import cv2
import numpy as np
import os
from pathlib import Path
from pathlib import Path



PREDEFINED_H = np.array([
    [1.2, 0.0, 100],
    [0.0, 1.2, 50],
    [0.0, 0.0, 1.0]
], dtype=np.float32)
# ---------------- MODELO SELECCIÓN ---------------- #
BASE_DIR = Path(__file__).resolve().parent

MODEL_DIR = BASE_DIR / "models"

def select_model(tipo_video):

    if tipo_video == "real":
        return str(MODEL_DIR / "best.pt")

    return str(MODEL_DIR / "v4.pt")

# ---------------- UTIL ---------------- #

def get_field_positions(frame_tracks, homography):
    team_positions = {"team_0": [], "team_1": []}

    for player in frame_tracks["players"].values():
        if "team" not in player:
            continue

        bbox = player["bbox"]

        cx = (bbox[0] + bbox[2]) / 2
        cy = bbox[3]

        field_point = homography.transform_point([cx, cy])

        if field_point is not None:
            team_positions[player["team"]].append(field_point)

    return team_positions


# ---------------- PIPELINE PRINCIPAL ---------------- #

def run_pipeline(video_path, tipo_video):
    video_path = Path(video_path).resolve()

    print("Video:", video_path)
    print("Existe:", video_path.exists())
    print(f"📥 Procesando: {video_path}")

    print("A. Seleccionando modelo")
    model_path = select_model(tipo_video)

    tracker = Tracker(model_path)
    metrics = TeamMetrics()
    homography = HomographyTransformer()
    drawer = FieldDrawer()

    # -------------------------
    # TRACKING
    # -------------------------
    print("B. Tracking")
    tracks = tracker.get_object_tracks(str(video_path))
    
    # -------------------------
    # LEER VÍDEO
    # -------------------------
    print("C. Tracking terminado")
    video_frames, fps = read_video(str(video_path))
    print("FPS:", fps)
    print("Frames:", len(video_frames))
    print("Tracks players:", len(tracks["players"]))

    for i in range(3):
        print("Frame", i, "players:", len(tracks["players"][i]))

    # -------------------------
    # CLASIFICAR EQUIPOS
    # -------------------------
    print("D. Video leído")
    #tracker.fit_teams(video_frames, tracks)

    # -------------------------
    # DIBUJAR DETECCIONES
    # -------------------------
    print("E. Equipos listos")
    output_frames = tracker.draw_annotations(
    video_frames,
    tracks
)
    cv2.imwrite("outputs/debug_frame.jpg", output_frames[0])
    print("F. Anotaciones listas")
    # -------------------------
    # HOMOGRAFÍA
    # -------------------------

    homography.H = PREDEFINED_H

    field_frames = []

    # -------------------------
    # MÉTRICAS + CAMPO 2D
    # -------------------------

    for i in range(len(video_frames)):

        frame_tracks = {
            "players": tracks["players"][i],
            "ball": tracks["ball"][i],
        }

        metrics.process_frame(frame_tracks)

        team_positions = get_field_positions(
            {"players": tracks["players"][i]},
            homography
        )

        field = drawer.draw_field()

        field = drawer.draw_players(
            field,
            team_positions
        )

        field_frames.append(field)

    # -------------------------
    # MÉTRICAS
    # -------------------------

    stats = metrics.get_averages()

    frame_metrics = metrics.get_frame_metrics()

    # -------------------------
    # RUTAS
    # -------------------------

    os.makedirs("outputs", exist_ok=True)

    filename = os.path.basename(video_path)

    video_out = os.path.join("outputs", filename)
    field_out = os.path.join(
        "outputs",
        filename.replace(".mp4", "_field.mp4")
    )
    thumbnail_out = video_out.replace(".mp4", ".jpg")
    
    
    video_out = video_out.replace("\\", "/")
    field_out = field_out.replace("\\", "/")
    thumbnail_out = thumbnail_out.replace("\\", "/")

    # -------------------------
    # GUARDAR
    # -------------------------
    print("Output frames:", len(output_frames))
    print("Field frames:", len(field_frames))
    print(output_frames[0].shape)
    print("G. Video guardado")
    save_video(output_frames, video_out, fps)
    print("H. Campo guardado")
    save_video(field_frames, field_out, fps)
    print(video_out)
    print(os.path.exists(video_out))
    
    middle = len(output_frames) // 2

    cv2.imwrite(
        thumbnail_out,
        output_frames[middle]
    )
    print("Video:", video_out)
    print("Campo:", field_out)
    print("Miniatura:", thumbnail_out)
   
    result = {
    "stats": stats,
    "frame_metrics": frame_metrics,
    "video_url": video_out,
    "field_url": field_out,
    "thumbnail": thumbnail_out,
}

    print(result)

    return result