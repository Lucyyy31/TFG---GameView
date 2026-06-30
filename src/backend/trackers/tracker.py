import cv2
import os
import numpy as np
import pickle
from ultralytics import YOLO
from sklearn.cluster import KMeans
from utils import get_center_of_bbox, get_bbox_width


class Tracker:
    def __init__(self, model_path):
        self.model = YOLO(model_path)

        # Equipos
        self.team_cache = {}
        self.team_centroids = None
        self.is_fitted = False
        self.color_cache = {}

    # ---------------- TRACKING (YOLO) ---------------- #

    def get_object_tracks(self, video_path, read_from_stub=False, stub_path=None):

        if read_from_stub and stub_path is not None and os.path.exists(stub_path):
            with open(stub_path, "rb") as f:
                return pickle.load(f)

        results = self.model.track(
            source=video_path,
            persist=True,
            conf=0.4,
            stream=True,
            half=True,
            imgsz=320,
            verbose=False
        )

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

                if label == "player":
                    tracks["players"][frame_num][track_id] = {"bbox": bbox}

                elif label == "referee":
                    tracks["referee"][frame_num][track_id] = {"bbox": bbox}

                elif label == "goalkeeper":
                    tracks["goalkeeper"][frame_num][track_id] = {"bbox": bbox}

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
        width = get_bbox_width(bbox)

        cv2.ellipse(
            frame,
            (x_center, y2),
            (int(width), int(0.35 * width)),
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

    def draw_traingle(self, frame, bbox, color):
        y = int(bbox[1])
        x, _ = get_center_of_bbox(bbox)

        pts = np.array([[x, y], [x - 10, y - 20], [x + 10, y - 20]])
        cv2.drawContours(frame, [pts], 0, color, cv2.FILLED)
        return frame

    def draw_annotations(self, video_frames, tracks):
        output_video_frames = []

        for frame_num, frame in enumerate(video_frames):
            frame = frame.copy()

            player_dict = tracks["players"][frame_num]
            ball_dict = tracks["ball"][frame_num]
            referee_dict = tracks["referee"][frame_num]

            for track_id, player in player_dict.items():
                team = self.get_player_team(frame, player["bbox"], track_id)
                player["team"] = team

                if team == "team_0":
                    color = (255, 0, 0)
                elif team == "team_1":
                    color = (0, 0, 255)
                else:
                    color = (128, 128, 128)

                frame = self.draw_ellipse(frame, player["bbox"], color, track_id)

            for _, referee in referee_dict.items():
                frame = self.draw_ellipse(frame, referee["bbox"], (0, 255, 255))

            for _, ball in ball_dict.items():
                frame = self.draw_traingle(frame, ball["bbox"], (0, 255, 0))

            output_video_frames.append(frame)

        return output_video_frames

    def get_object_tracks_from_frames(self, frames):

        results = self.model.predict(
         source=frames,
         conf=0.4,
            stream=True,
            imgsz=320,
            verbose=False
        )

        tracks = {"players": [], "goalkeeper": [], "referee": [], "ball": []}

        for r in results:

            frame_players = {}
            frame_goalkeepers = {}
            frame_referees = {}
            frame_ball = {}

            if r.boxes is None or r.boxes.id is None:
                tracks["players"].append(frame_players)
                tracks["goalkeeper"].append(frame_goalkeepers)
                tracks["referee"].append(frame_referees)
                tracks["ball"].append(frame_ball)
                continue

            boxes = r.boxes.xyxy.cpu().numpy()
            class_ids = r.boxes.cls.cpu().numpy().astype(int)
            track_ids = r.boxes.id.cpu().numpy().astype(int)
            names = r.names

            for box, cls_id, track_id in zip(boxes, class_ids, track_ids):

                label = names[cls_id]
                bbox = box.tolist()

                if label == "player":
                    frame_players[track_id] = {"bbox": bbox}

                elif label == "goalkeeper":
                    frame_goalkeepers[track_id] = {"bbox": bbox}

                elif label == "referee":
                    frame_referees[track_id] = {"bbox": bbox}

                elif label == "ball":
                    frame_ball[1] = {"bbox": bbox}

            tracks["players"].append(frame_players)
            tracks["goalkeeper"].append(frame_goalkeepers)
            tracks["referee"].append(frame_referees)
            tracks["ball"].append(frame_ball)

        return tracks