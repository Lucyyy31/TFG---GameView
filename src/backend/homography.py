import cv2
import numpy as np


class HomographyTransformer:
    def __init__(self):
        self.H = None

    def compute_homography(self, image_points, field_points):
        """
        image_points: puntos en el frame (pixeles)
        field_points: puntos en el campo (metros)
        """
        self.H, _ = cv2.findHomography(image_points, field_points)

    def transform_point(self, point):
        if self.H is None:
            return None

        pt = np.array([[point]], dtype=np.float32)
        transformed = cv2.perspectiveTransform(pt, self.H)
        return transformed[0][0]

    def transform_points(self, points):
        if self.H is None or len(points) == 0:
            return []

        pts = np.array(points, dtype=np.float32).reshape(-1, 1, 2)
        transformed = cv2.perspectiveTransform(pts, self.H)
        return transformed.reshape(-1, 2)
