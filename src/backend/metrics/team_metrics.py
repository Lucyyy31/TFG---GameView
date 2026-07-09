import numpy as np
import cv2
from collections import Counter

class TeamMetrics:
    def __init__(self):
        self.metrics = {"team_0": [], "team_1": []}
        self.phases = {
            "team_0": [],
            "team_1": []
        }

    # ---------------- UTIL ---------------- #

    def get_centers(self, players_dict):
        centers = []
        for player in players_dict.values():
            bbox = player["bbox"]
            x1, y1, x2, y2 = bbox
            cx = (x1 + x2) / 2
            cy = (y1 + y2) / 2
            centers.append([cx, cy])
        return np.array(centers)

    # ---------------- MÉTRICAS ---------------- #

    def compute_width(self, points):
        if len(points) < 2:
            return 0
        xs = points[:, 0]
        return np.max(xs) - np.min(xs)

    def compute_depth(self, points):
        if len(points) < 2:
            return 0
        ys = points[:, 1]
        return np.max(ys) - np.min(ys)

    def compute_area(self, points):
        if len(points) < 3:
            return 0
        return cv2.contourArea(points.astype(np.float32))

    def compute_mean_distance(self, points):
        if len(points) < 2:
            return 0
        diff = points[:, None, :] - points[None, :, :]
        dist = np.sqrt((diff ** 2).sum(axis=-1))
        return dist[np.triu_indices(len(points), 1)].mean()

        
    def compute_compactness(self, width, depth, area):

        if width == 0 or depth == 0:
            return 0

        return area / (width * depth)
    # ---------------- MAIN ---------------- #

    def process_frame(self, tracks_frame):

        teams = {"team_0": [], "team_1": []}
        ball_point = None

        # jugadores
        for track_id, player in tracks_frame["players"].items():
            if "team" not in player:
                continue

            bbox = player["bbox"]
            cx = (bbox[0] + bbox[2]) / 2
            cy = (bbox[1] + bbox[3]) / 2

            teams[player["team"]].append([cx, cy])

        # balón
        if len(tracks_frame["ball"]) > 0:
            ball = list(tracks_frame["ball"].values())[0]
            bbox = ball["bbox"]
            ball_point = np.array([(bbox[0] + bbox[2]) / 2, (bbox[1] + bbox[3]) / 2])
        
        # Estimar qué equipo tiene la posesión
        possession = self.estimate_possession(teams, ball_point)
        # calcular métricas
        frame_metrics = {}

        for team, pts in teams.items():
            if len(pts) == 0:
                continue
            pts = np.array(pts)
            width = self.compute_width(pts)
            depth = self.compute_depth(pts)
            area = self.compute_area(pts)
            dist = self.compute_mean_distance(pts)
            compactness = self.compute_compactness(width,depth,area)
            phase = self.classify_frame_phase(team,possession,width,depth,area,dist,compactness)

            self.phases[team].append(phase)
            frame_metrics[team] = {
                "width": width,
                 "depth": depth,
                "area": area,
                "distance": dist,
                "compactness": compactness,
                "phase": phase
            }
        
            self.metrics[team].append(frame_metrics[team])

        return frame_metrics

    # ---------------- FINAL ---------------- #

    def get_averages(self):

        result = {}

        for team, values in self.metrics.items():

            if len(values) == 0:
                result[team] = {
                    "anchura_media": 0,
                    "profundidad_media": 0,
                    "superficie_media": 0,
                    "distancia_media": 0,
                    "compacidad_media": 0,
                    "tipo_fase_predominante": "unknown",
                }
                continue

            widths = []
            depths = []
            areas = []
            dists = []
            compactness=[]

            for v in values:
                if "width" in v:
                    widths.append(v["width"])
                if "depth" in v:
                   depths.append(v["depth"])
                if "area" in v:
                    areas.append(v["area"])
                if "distance" in v:
                    dists.append(v["distance"])
                if "compactness" in v:
                    compactness.append(v["compactness"])
        

            result[team] = {
                "anchura_media": np.mean(widths) if widths else 0,
                "profundidad_media": np.mean(depths) if depths else 0,
                "superficie_media": np.mean(areas) if areas else 0,
                "distancia_media": np.mean(dists) if dists else 0,
                "compacidad_media": np.mean(compactness) if compactness else 0,
            }
            
        for team in ["team_0", "team_1"]:

            if len(self.phases[team]) == 0:

                result[team]["tipo_fase_predominante"] = "unknown"

            else:

                result[team]["tipo_fase_predominante"] = Counter(
                self.phases[team]).most_common(1)[0][0]

        

        return result
    
    def estimate_possession(self, teams, ball_point):

        if ball_point is None:
            return None

        min_dist = float("inf")
        possession = None

        for team, pts in teams.items():

            if len(pts) == 0:
                continue

            pts = np.array(pts)

            dists = np.linalg.norm(pts - ball_point, axis=1)

            if np.min(dists) < min_dist:
                min_dist = np.min(dists)
                possession = team

        return possession
    
    def classify_frame_phase(self,team,possession,width,depth,area,distance,compactness):

        score = 0

        # Tener la posesión favorece una fase ofensiva
        if possession == team:
            score += 2
        else:
            score -= 2

        # Equipo bastante abierto
        if width > 250:
            score += 1

        # Equipo con mucha profundidad
        if depth > 180:
            score += 1

        # Gran superficie ocupada
        if area > 25000:
            score += 1

        # Jugadores separados
        if distance > 180:
            score += 1

        # Poco compacto
        if compactness < 0.45:
            score += 1

        # Clasificación final
        if score >= 4:
            return "Ofensiva"

        elif score >= 1:
            return "Equilibrada"

        else:
            return "Defensiva"
    
    def get_frame_metrics(self):
        return self.metrics