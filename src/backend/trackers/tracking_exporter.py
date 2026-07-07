class TrackerExporter:

    def __init__(self, homography):
        self.homography = homography

    def export(self, tracks):

        entidades = {}
        posiciones = []

        total_frames = len(tracks["players"])

        for numero_frame in range(total_frames):

            # -------------------------
            # JUGADORES
            # -------------------------
            for tracking_id, jugador in tracks["players"][numero_frame].items():

                tracking_key = f"player_{tracking_id}"

                if tracking_key not in entidades:

                    entidades[tracking_key] = {
                    "tracking_key": tracking_key,
                    "tracking_id": int(tracking_id),
                    "equipo": jugador.get("team", "U"),
                    "tipo": "jugador"
                    }

                self._guardar_posicion(
                posiciones,
                numero_frame,
                tracking_key,
                jugador["bbox"]
                )

            # -------------------------
            # ÁRBITROS
            # -------------------------
            if "referees" in tracks:

                for tracking_id, arbitro in tracks["referees"][numero_frame].items():

                    tracking_key = f"ref_{tracking_id}"

                    if tracking_key not in entidades:

                        entidades[tracking_key] = {
                        "tracking_key": tracking_key,
                        "tracking_id": int(tracking_id),
                        "equipo": None,
                        "tipo": "arbitro"
                        }

                    self._guardar_posicion(
                    posiciones,
                    numero_frame,
                    tracking_key,
                    arbitro["bbox"]
                    )

            # -------------------------
            # BALÓN
            # -------------------------
            if "ball" in tracks:

                for tracking_id, balon in tracks["ball"][numero_frame].items():

                    tracking_key = f"ball_{tracking_id}"

                    if tracking_key not in entidades:

                        entidades[tracking_key] = {
                        "tracking_key": tracking_key,
                        "tracking_id": int(tracking_id),
                        "equipo": None,
                        "tipo": "balon"
                    }

                    self._guardar_posicion(
                    posiciones,
                    numero_frame,
                    tracking_key,
                    balon["bbox"]
                    )

        return entidades, posiciones

    def _guardar_posicion(
    self,
    posiciones,
    numero_frame,
    tracking_key,
    bbox
):

        cx = (bbox[0] + bbox[2]) / 2
        cy = bbox[3]

        punto = self.homography.transform_point((cx, cy))

        if punto is None:
            return

        if numero_frame == 0:
            print(
            f"[HOMOGRAPHY] {tracking_key} | "
            f"imagen=({cx:.1f}, {cy:.1f}) -> "
            f"campo=({punto[0]:.1f}, {punto[1]:.1f})"
            )

        posiciones.append({
        "frame": int(numero_frame),
        "tracking_key": tracking_key,
        "x": float(punto[0]),
        "y": float(punto[1])
    })