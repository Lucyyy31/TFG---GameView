import numpy as np
import cv2


class JugadaMetrics:


    def compute_width(self, points):

        if len(points) < 2:
            return 0

        return float(
            np.max(points[:,0]) -
            np.min(points[:,0])
        )


    def compute_depth(self, points):

        if len(points) < 2:
            return 0

        return float(
            np.max(points[:,1]) -
            np.min(points[:,1])
        )


    def compute_area(self, points):

        if len(points) < 3:
            return 0

        hull = cv2.convexHull(
            points.astype(np.float32)
        )

        return float(
            cv2.contourArea(hull)
        )


    def compute_offensive_index(
        self,
        width,
        depth,
        area
    ):

        return float(
            width * 0.3 +
            depth * 0.4 +
            area * 0.0003
        )


    def compute_defensive_index(
        self,
        width,
        depth,
        area
    ):

        if width == 0 or depth == 0:
            return 0

        compactness = area/(width*depth)

        return float(
            compactness*100
        )


    def calculate(self, jugadores):


        equipos = {
    "team1": [],
    "team2": []
}


        for jugador in jugadores:

            equipo = jugador["equipo"]


            if equipo in equipos:

                equipos[equipo].append(
                    [
                        jugador["x"],
                        jugador["y"]
                    ]
                )


        resultado={}


        for equipo, puntos in equipos.items():


            if len(puntos)==0:
                continue


            puntos=np.array(puntos)


            anchura=self.compute_width(
                puntos
            )


            profundidad=self.compute_depth(
                puntos
            )


            superficie=self.compute_area(
                puntos
            )


            indice_ofensivo=self.compute_offensive_index(
                anchura,
                profundidad,
                superficie
            )


            indice_defensivo=self.compute_defensive_index(
                anchura,
                profundidad,
                superficie
            )


            resultado[equipo]={

                "anchura":anchura,

                "profundidad":profundidad,

                "superficie":superficie,

                "indice_ofensivo":indice_ofensivo,

                "indice_defensivo":indice_defensivo
            }


        return resultado