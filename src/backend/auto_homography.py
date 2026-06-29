import cv2
import numpy as np


class AutoHomography:

    def __init__(self):
        self.H = None
        self.confidence = 1.0
        self.fails = 0

    # ---------------- HOMOGRAPHY FIJA BASE ---------------- #
    def get_default_homography(self, frame_shape):
        h, w = frame_shape[:2]

        # puntos aproximados del campo en imagen (AJUSTABLE)
        image_points = np.array([
            [w * 0.2, h * 0.8],  # bottom-left
            [w * 0.8, h * 0.8],  # bottom-right
            [w * 0.3, h * 0.3],  # top-left
            [w * 0.7, h * 0.3],  # top-right
        ], dtype=np.float32)

        field_points = np.array([
            [0, 0],
            [105, 0],
            [0, 68],
            [105, 68],
        ], dtype=np.float32)

        H, _ = cv2.findHomography(image_points, field_points)
        return H

    # ---------------- COMPUTE (SOLO SI FALLA) ---------------- #
    def compute_homography(self, frame):

        # si ya existe buena homografía → reutilizar
        if self.H is not None and self.confidence > 0.7:
            return self.H

        try:
            H = self.get_default_homography(frame.shape)

            if H is None:
                raise ValueError("Homography failed")

            self.H = H
            self.confidence = 1.0
            self.fails = 0

            return H

        except Exception:
            self.fails += 1
            self.confidence *= 0.5

            if self.fails > 3:
                print("⚠️ Recalculando fallback homography")

                # último recurso: identidad (evita crash)
                self.H = np.eye(3)

            return self.H

    # ---------------- TRANSFORM ---------------- #
    def transform_point(self, point):
        if self.H is None:
            return None

        pt = np.array([[point]], dtype=np.float32)
        transformed = cv2.perspectiveTransform(pt, self.H)
        return transformed[0][0]