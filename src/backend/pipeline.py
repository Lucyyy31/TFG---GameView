from utils.video_utils import read_video, save_video
from trackers.tracker import Tracker
from metrics.team_metrics import TeamMetrics

from homography import HomographyTransformer
from auto_homography import AutoHomography
from field_drawer import FieldDrawer
import cv2
import numpy as np

PREDEFINED_H = np.array([
    [1.2, 0.0, 100],
    [0.0, 1.2, 50],
    [0.0, 0.0, 1.0]
], dtype=np.float32)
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

    print(f"📥 Procesando: {video_path}")

    FRAME_SKIP = 2

    model_path = select_model(video_path)

    tracker = Tracker(model_path)
    metrics = TeamMetrics()
    homography = HomographyTransformer()
    drawer = FieldDrawer()

    # ✅ 1. VIDEO COMO LISTA REAL
    video_frames = read_video(video_path)

    # ---------------- TRACKING ---------------- #
    tracks = tracker.get_object_tracks(video_path)

    tracker.fit_teams(video_frames, tracks)

    output_frames = []
    field_frames = []

    # ---------------- HOMOGRAPHY FIJA ---------------- #
    homography.H = PREDEFINED_H

    # ---------------- LOOP ---------------- #
    for i in range(0, len(video_frames), FRAME_SKIP):

        frame = video_frames[i]

        frame_tracks = {
            "players": tracks["players"][i],
            "ball": tracks["ball"][i],
        }

        # -------- MÉTRICAS -------- #
        metrics.process_frame(frame_tracks)

        # -------- CAMPO 2D -------- #
        team_positions = get_field_positions(
            {"players": tracks["players"][i]},
            homography
        )

        field = drawer.draw_field()
        field = drawer.draw_players(field, team_positions)

        field_frames.append(field)

        # -------- VIDEO OUTPUT -------- #
        output_frames.append(frame)

    # ---------------- FINAL ---------------- #
    stats = metrics.get_averages()

    video_out = f"outputs/{video_path.split('/')[-1]}"
    field_out = video_out.replace(".mp4", "_field.mp4")

    save_video(output_frames, video_out)
    save_video(field_frames, field_out)

    return {
        "stats": stats,
        "video_url": video_out,
        "field_url": field_out
    }