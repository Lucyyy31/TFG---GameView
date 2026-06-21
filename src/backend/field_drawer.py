import cv2
import numpy as np


class FieldDrawer:
    def __init__(self, width=680, height=420):
        self.width = width
        self.height = height

    def draw_field(self):
        field = np.zeros((self.height, self.width, 3), dtype=np.uint8)
        field[:] = (0, 128, 0)

        # líneas básicas
        cv2.rectangle(
            field, (0, 0), (self.width - 1, self.height - 1), (255, 255, 255), 2
        )
        cv2.line(
            field,
            (self.width // 2, 0),
            (self.width // 2, self.height),
            (255, 255, 255),
            2,
        )

        return field

    def draw_players(self, field, team_positions):
        scale_x = self.width / 105
        scale_y = self.height / 68

        for team, players in team_positions.items():
            for p in players:
                x = int(p[0] * scale_x)
                y = int(p[1] * scale_y)

                if team == "team_0":
                    color = (255, 0, 0)
                else:
                    color = (0, 0, 255)

                cv2.circle(field, (x, y), 5, color, -1)

        return field
