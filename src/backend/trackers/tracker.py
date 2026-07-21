import cv2
import os
import numpy as np
import pickle
from ultralytics import YOLO
from sklearn.cluster import KMeans
from utils import get_center_of_bbox, get_bbox_width
from math import hypot
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
TRACKER_CFG = BASE_DIR / "trackers" / "bytetrack_custom.yaml"
class Tracker:
    def __init__(self, model_path):
        self.model = YOLO(model_path)

        # Equipos
        self.team_cache = {}
        self.team_centroids = None
        self.is_fitted = False
        self.color_cache = {}
        self.team_colors = {
    "team_0": [255, 0, 0],      # azul (BGR)
    "team_1": [0, 0, 255]       # rojo   
}
    

    # ---------------- TRACKING (YOLO) ---------------- #

    def get_object_tracks(self, video_path, read_from_stub=False, stub_path=None):

        if read_from_stub and stub_path is not None and os.path.exists(stub_path):
            with open(stub_path, "rb") as f:
                return pickle.load(f)
        print(TRACKER_CFG)
        print(TRACKER_CFG.exists())
        results = self.model.track(
        source=video_path,
        persist=True,
        conf=0.4,
        stream=True,
        imgsz=320,
        tracker=str(TRACKER_CFG),
        verbose=False
    )
        print("Track() ha devuelto el generador")
        tracks = {"players": [], "goalkeeper": [], "referee": [], "ball": []}

        for frame_num, r in enumerate(results):

            tracks["players"].append({})
            tracks["goalkeeper"].append({})
            tracks["referee"].append({})
            tracks["ball"].append({})

            if r.boxes is None or r.boxes.id is None:
                continue

            boxes = r.boxes.xyxy.cpu().numpy()
            class_ids = r.boxes.cls.cpu().numpy().astype(int)
            track_ids = r.boxes.id.cpu().numpy().astype(int)

            names = r.names

            for box, cls_id, track_id in zip(boxes, class_ids, track_ids):

                label = names[cls_id]
                bbox = box.tolist()

                if label in ["player-team1", "player-team2"]:
                    tracks["players"][frame_num][track_id] = {
                    "bbox": bbox,
                    "team": "team_0" if label == "player-team1" else "team_1"
                }

                elif label == "referee":
                    tracks["referee"][frame_num][track_id] = {"bbox": bbox}

                elif label == "ball":
                    tracks["ball"][frame_num][1] = {"bbox": bbox}
        
        if stub_path is not None:
            with open(stub_path, "wb") as f:
                pickle.dump(tracks, f)

        return tracks

    # ---------------- COLOR ---------------- #

    def extract_player_color(self, frame, bbox, track_id=None):
        if track_id in self.color_cache:
            return self.color_cache[track_id]

        x1, y1, x2, y2 = map(int, bbox)
        player_img = frame[y1:y2, x1:x2]

        if player_img.size == 0:
            return None

        upper_body = player_img[0:int(player_img.shape[0] * 0.5), :]

        if upper_body.size == 0:
            return None

        hsv = cv2.cvtColor(upper_body, cv2.COLOR_BGR2HSV)
        color = hsv.mean(axis=(0, 1))

        if track_id is not None:
            self.color_cache[track_id] = color

        return color

    # ---------------- FIT EQUIPOS ---------------- #

    def fit_teams(self, frames, tracks, max_players=10):
        """
        Entrena KMeans para separar equipos usando color de camiseta.
        Versión optimizada para reducir CPU y evitar overfitting de muestras.
        """

        colors = []
        samples = 0

        # 🔥 solo primeras frames (evita recorrer todo el video)
        max_frames = min(len(frames), 30)

        for frame_num in range(max_frames):

            frame = frames[frame_num]
            players = tracks["players"][frame_num]

            for track_id, player in players.items():

                # extraer color (ya cacheado internamente en tracker)
                color = self.extract_player_color(frame, player["bbox"], track_id)

                if color is None:
                    continue

                colors.append(color)
                samples += 1

                # 🔥 corte temprano (MUY IMPORTANTE)
                if samples >= max_players:
                    break

            if samples >= max_players:
                break

        # 🔥 no hay datos suficientes
        if len(colors) < 2:
            return

        colors = np.array(colors, dtype=np.float32)

        # 🔥 normalización (reduce sensibilidad a iluminación)
        colors = colors / 255.0

        # 🔥 KMeans más ligero
        kmeans = KMeans(
        n_clusters=2,
        n_init=3,
        max_iter=100,
        random_state=0
        ).fit(colors)

        self.team_centroids = kmeans.cluster_centers_
        self.is_fitted = True

        # 🔥 reset cache por seguridad (evita contaminación entre vídeos)
        self.team_cache = {}
    # ---------------- ASIGNAR EQUIPO ---------------- #

    def get_player_team(self, frame, bbox, track_id):
        if track_id in self.team_cache:
            return self.team_cache[track_id]

        if not self.is_fitted:
            return None

        color = self.extract_player_color(frame, bbox, track_id)
        if color is None:
            return None

        distances = [np.linalg.norm(color - c) for c in self.team_centroids]
        team_id = int(np.argmin(distances))

        team = f"team_{team_id}"
        self.team_cache[track_id] = team

        return team

    # ---------------- DRAW ---------------- #

    def draw_ellipse(self, frame, bbox, color, track_id=None):

        y2 = int(bbox[3])

        x_center, _ = get_center_of_bbox(bbox)
        x_center = int(x_center)

        width = get_bbox_width(bbox)

        cv2.ellipse(
        frame,
        (x_center, y2),
        (int(width * 0.5), int(width * 0.35)),
        0.0,
        -45,
        235,
        color,
        2,
    )

        if track_id is not None:
            cv2.putText(
            frame,
            str(track_id),
            (x_center, y2 + 15),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.5,
            (0, 0, 0),
            2,
            )

        return frame

    def draw_triangle(self, frame, bbox, color):
        y = int(bbox[0])
        x, _ = get_center_of_bbox(bbox)

        pts = np.array([[x, y], [x - 10, y - 20], [x + 10, y - 20]])
        cv2.drawContours(frame, [pts], 0, color, cv2.FILLED)
        return frame

    def draw_bbox(self, frame, bbox, color, track_id=None):

        x1, y1, x2, y2 = map(int, bbox)

        cv2.rectangle(
            frame,
            (x1, y1),
            (x2, y2),
            color,
        2
        )

        if track_id is not None:
            cv2.putText(
                frame,
                str(track_id),
                (x1, y1 - 5),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.5,
                color,
                2
            )

        return frame

    def draw_annotations(self, video_frames, tracks):
        print("Entrando en draw_annotations")

        output_video_frames = []

        for frame_num, frame in enumerate(video_frames):

        # Ya NO hacemos frame.copy()

            player_dict = tracks["players"][frame_num]
            ball_dict = tracks["ball"][frame_num]
            referee_dict = tracks["referee"][frame_num]

            for track_id, player in player_dict.items():
                team = player["team"]

                if team == "team_0":
                    color = tuple(self.team_colors[team])
                elif team == "team_1":
                    color = tuple(self.team_colors[team])
                else:
                    color = (128, 128, 128)

                self.draw_ellipse(
        frame,
        player["bbox"],
        color,
        track_id
    )

            for _, referee in referee_dict.items():
                self.draw_ellipse(
        frame,
        referee["bbox"],
        (0, 255, 255),
        track_id
    )

            for _, ball in ball_dict.items():
                self.draw_triangle(frame, ball["bbox"], (0, 255, 0))

            output_video_frames.append(frame)

        return output_video_frames
    
    
   

    def merge_track_ids(self, tracks, max_gap_frames=15, max_distance_px=80):
        """
     Fusiona IDs del tracker que probablemente pertenecen al mismo jugador.

     Criterios:
        - mismo equipo
        - el segundo track aparece poco después de desaparecer el primero
            - la distancia entre la última posición y la primera del nuevo track es pequeña
    """

        # ----------------------------
        # Construir información de cada track
        # ----------------------------

        track_info = {}

        total_frames = len(tracks["players"])

        for frame in range(total_frames):

            for track_id, player in tracks["players"][frame].items():

                x = (player["bbox"][0] + player["bbox"][2]) / 2
                y = player["bbox"][3]

                if track_id not in track_info:

                    track_info[track_id] = {
                        "team": player["team"],
                        "first_frame": frame,
                        "last_frame": frame,
                        "first_pos": (x, y),
                        "last_pos": (x, y),
                    }

                else:

                    track_info[track_id]["last_frame"] = frame
                    track_info[track_id]["last_pos"] = (x, y)

        # ----------------------------
        # Buscar equivalencias
        # ----------------------------

        replacements = {}

        ids = sorted(track_info.keys())

        for old_id in ids:

            if old_id in replacements:
                continue

            old = track_info[old_id]

            for new_id in ids:

                if new_id == old_id:
                    continue

                if new_id in replacements:
                    continue

                new = track_info[new_id]

                # mismo equipo
                if old["team"] != new["team"]:
                    continue

                # el nuevo debe aparecer después
                gap = new["first_frame"] - old["last_frame"]

                if gap <= 0 or gap > max_gap_frames:
                    continue

                dist = hypot(
                    old["last_pos"][0] - new["first_pos"][0],
                    old["last_pos"][1] - new["first_pos"][1],
                )

                if dist > max_distance_px:
                    continue

                replacements[new_id] = old_id

        print("Fusiones encontradas:")
        for k, v in replacements.items():
            print(f"{k} -> {v}")

        # ----------------------------
        # Aplicar cambios
        # ----------------------------

        for frame in range(total_frames):

            nuevos = {}

            for track_id, player in tracks["players"][frame].items():

                final_id = replacements.get(track_id, track_id)

                nuevos[final_id] = player

            tracks["players"][frame] = nuevos

        return tracks;