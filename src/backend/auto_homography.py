import cv2
import numpy as np


class AutoHomography:

    def __init__(self):
        self.H = None

    def remove_green(self, frame):
        hsv = cv2.cvtColor(frame, cv2.COLOR_BGR2HSV)

        # máscara verde (césped)
        mask = cv2.inRange(hsv, (35, 40, 40), (85, 255, 255))

        # invertimos → nos quedamos con líneas blancas
        mask = cv2.bitwise_not(mask)

        return mask

    def detect_lines(self, mask):
        edges = cv2.Canny(mask, 50, 150)

        lines = cv2.HoughLinesP(
            edges,
            1,
            np.pi / 180,
            threshold=100,
            minLineLength=100,
            maxLineGap=10,
        )

        return lines

    def get_intersections(self, lines):
        points = []

        if lines is None:
            return points

        for l1 in lines:
            for l2 in lines:
                x1, y1, x2, y2 = l1[0]
                x3, y3, x4, y4 = l2[0]

                denom = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4)
                if denom == 0:
                    continue

                px = (
                    (x1 * y2 - y1 * x2) * (x3 - x4) - (x1 - x2) * (x3 * y4 - y3 * x4)
                ) / denom
                py = (
                    (x1 * y2 - y1 * x2) * (y3 - y4) - (y1 - y2) * (x3 * y4 - y3 * x4)
                ) / denom

                points.append([px, py])

        return np.array(points)

    def compute_homography(self, frame):

        mask = self.remove_green(frame)
        lines = self.detect_lines(mask)
        points = self.get_intersections(lines)

        if len(points) < 4:
            return None

        # seleccionar 4 extremos (simple)
        points = np.array(points)

        # bounding box de intersecciones
        min_x, min_y = np.min(points, axis=0)
        max_x, max_y = np.max(points, axis=0)

        image_points = np.array(
            [
                [min_x, min_y],
                [max_x, min_y],
                [min_x, max_y],
                [max_x, max_y],
            ],
            dtype=np.float32,
        )

        field_points = np.array(
            [
                [0, 0],
                [105, 0],
                [0, 68],
                [105, 68],
            ],
            dtype=np.float32,
        )

        H, _ = cv2.findHomography(image_points, field_points)

        self.H = H
        return H

    def transform_point(self, point):
        if self.H is None:
            return None

        pt = np.array([[point]], dtype=np.float32)
        transformed = cv2.perspectiveTransform(pt, self.H)
        return transformed[0][0]
