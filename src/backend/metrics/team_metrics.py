import numpy as np
from scipy.spatial import ConvexHull
from scipy.spatial.distance import pdist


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
        hull = ConvexHull(points)
        return hull.volume

    def compute_mean_distance(self, points):
        if len(points) < 2:
            return 0
        return np.mean(pdist(points))

    def compute_phase(self, team_points, ball_point):
        if len(team_points) == 0 or ball_point is None:
            return "unknown"

        center = np.mean(team_points, axis=0)
        dist = np.linalg.norm(center - ball_point)

        if dist < 50:
            return "ataque"
        elif dist < 150:
            return "transicion"
        else:
            return "defensa"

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
            phase = self.compute_phase(pts, ball_point)

            frame_metrics[team] = {
                "width": width,
                "depth": depth,
                "area": area,
                "distance": dist,
                "phase": phase,
            }

            self.metrics[team].append(frame_metrics[team])

        return frame_metrics

    # ---------------- FINAL ---------------- #

    def get_averages(self):

        result = {}

        for team, values in self.metrics.items():
            widths = [v["width"] for v in values]
            depths = [v["depth"] for v in values]
            areas = [v["area"] for v in values]
            dists = [v["distance"] for v in values]

            phases = [v["phase"] for v in values]

            result[team] = {
                "anchura_media": np.mean(widths),
                "profundidad_media": np.mean(depths),
                "superficie_media": np.mean(areas),
                "distancia_media": np.mean(dists),
                "tipo_fase_predominante": max(set(phases), key=phases.count),
            }

        return result
