import numpy as np
from scipy.spatial import ConvexHull
from scipy.spatial.distance import pdist
import cv2


class TeamMetrics:
    def __init__(self):
        self.metrics = {"team_0": [], "team_1": []}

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

    def classify_phase(self, score):
        if score >= 3:
            return "Ofensiva"
        elif score == 2:
            return "Equilibrada"
        else:
            return "Defensiva"
        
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

            frame_metrics[team] = {
                "width": width,
                 "depth": depth,
                "area": area,
                "distance": dist,
                "compactness": compactness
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
            
        team0 = result["team_0"]
        team1 = result["team_1"]

        score0 = 0
        score1 = 0
            
        if team0["anchura_media"] > team1["anchura_media"] * 1.10:
                score0 += 1
        elif team1["anchura_media"] > team0["anchura_media"] * 1.10:
                score1 += 1

        if team0["profundidad_media"] > team1["profundidad_media"] * 1.10:
                score0 += 1
        elif team1["profundidad_media"] > team0["profundidad_media"] * 1.10:
                score1 += 1

        if team0["superficie_media"] > team1["superficie_media"] * 1.10:
                score0 += 1
        elif team1["superficie_media"] > team0["superficie_media"] * 1.10:
                score1 += 1

        if team0["distancia_media"] > team1["distancia_media"] * 1.10:
                score0 += 1
        elif team1["distancia_media"] > team0["distancia_media"] * 1.10:
                score1 += 1
                
        result["team_0"]["tipo_fase_predominante"] = self.classify_phase(score0)
        result["team_1"]["tipo_fase_predominante"] = self.classify_phase(score1)

        return result
    
    def get_frame_metrics(self):
        return self.metrics