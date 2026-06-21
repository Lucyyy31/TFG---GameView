from utils.video_utils import read_video, save_video
from trackers.tracker import Tracker
from metrics.team_metrics import TeamMetrics

from homography import HomographyTransformer
from auto_homography import AutoHomography
from field_drawer import FieldDrawer


# ---------------- MODELO SELECCIÓN ---------------- #

def select_model(video_path):
    """
    Decide qué modelo usar según el tipo de vídeo
    """

    if "fifa" in video_path.lower():
        return "models/best.pt"

    if "real" in video_path.lower():
        return "models/v4.pt"

    return "models/best.pt"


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

def run_pipeline(video_path):

    print(f"\n📥 Procesando vídeo: {video_path}")

    # ---------------- MODELO ---------------- #
    model_path = select_model(video_path)
    print(f"🤖 Modelo seleccionado: {model_path}")

    # ---------------- CARGA DE DATOS ---------------- #
    video_frames = read_video(video_path)
    tracker = Tracker(model_path)

    tracks = tracker.get_object_tracks(video_path)

    # ---------------- TRACKING ---------------- #
    tracker.fit_teams(video_frames, tracks)
    output_video_frames = tracker.draw_annotations(video_frames, tracks)

    # ---------------- MÉTRICAS ---------------- #
    metrics = TeamMetrics()

    for i in range(len(video_frames)):
        frame_tracks = {
            "players": tracks["players"][i],
            "ball": tracks["ball"][i],
        }
        metrics.process_frame(frame_tracks)

    stats = metrics.get_averages()

    print("📊 Stats calculadas")

    # ---------------- HOMOGRAFÍA ---------------- #
    auto_h = AutoHomography()
    homography = HomographyTransformer()

    print("🧭 Calculando homografía...")

    if len(video_frames) == 0:
        raise Exception("No se han podido leer frames del vídeo")

    H = auto_h.compute_homography(video_frames[0])

    if H is None:
        print("⚠️ No se pudo calcular homografía")
        return {
            "stats": stats,
            "video_url": None,
            "field_url": None
        }

    homography.H = H

    # ---------------- CAMPO 2D ---------------- #
    drawer = FieldDrawer()
    field_frames = []

    print("🎥 Generando campo 2D...")

    for i in range(len(video_frames)):
        frame_tracks = {
            "players": tracks["players"][i],
        }

        team_positions = get_field_positions(frame_tracks, homography)

        field = drawer.draw_field()
        field = drawer.draw_players(field, team_positions)

        field_frames.append(field)

    # ---------------- GUARDADO ---------------- #
    video_out = f"outputs/{video_path.split('/')[-1]}"
    field_out = video_out.replace(".mp4", "_field.mp4")

    print("💾 Guardando resultados...")

    save_video(output_video_frames, video_out)
    save_video(field_frames, field_out)

    print("✅ Pipeline completado")

    return {
        "stats": stats,
        "video_url": video_out,
        "field_url": field_out
    }