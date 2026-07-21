from fastapi import FastAPI, UploadFile, File, BackgroundTasks, Form, UploadFile, File, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from recommendation_service import recommend_formations
from pathlib import Path
from typing import Optional
import shutil
import os
from collections import defaultdict
from math import hypot
from database import get_connection
from pipeline import run_pipeline

from pydantic import BaseModel, EmailStr, model_validator
from typing import List
import bcrypt
import uuid
import json
import cv2
from fastapi import HTTPException
from metrics.jugadaMetrics import JugadaMetrics
app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")
app.mount("/outputs", StaticFiles(directory="outputs"), name="outputs")
UPLOAD_DIR = "uploads"
OUTPUT_DIR = "outputs"

os.makedirs(UPLOAD_DIR, exist_ok=True)
os.makedirs(OUTPUT_DIR, exist_ok=True)


# -----------------------------
# MODELOS
# -----------------------------

class Position(BaseModel):
    role: str
    x: float
    y: float

class FormationCreate(BaseModel):
    nombre: str
    descripcion: str
    tipo_base: str
    indice_ofensivo: float
    indice_defensivo: float
    indice_control: float
    id_usuario: int
    posiciones: List[Position]

class UserRegister(BaseModel):
    nombre: str
    email: EmailStr
    password: str
    rol: str

    
class UserLogin(BaseModel):
    email: EmailStr
    password: str

class PasswordReset(BaseModel):
    email: EmailStr
    password: str

class JugadorEjercicio(BaseModel):
    rol: str
    equipo: str
    x_inicial: float
    y_inicial: float


class MaterialEjercicio(BaseModel):
    nombre_material: str
    cantidad: int

class ElementoEjercicio(BaseModel):
    tipo: str

    sub_tipo: Optional[str] = None
    equipo: Optional[str] = None

    x: Optional[float] = None
    y: Optional[float] = None
    x2: Optional[float] = None
    y2: Optional[float] = None

    color: Optional[str] = None
    stroke_width: Optional[float] = None

    path: Optional[str] = None
    
class EjercicioCreate(BaseModel):

    nombre: str
    descripcion: str
    objetivos: str
    beneficios: str
    tipo: str
    duracion_min: int
    id_usuario: int

    elementos: List[ElementoEjercicio]

# -----------------------------
# JUGADAS MANUALES
# -----------------------------

class ElementoJugada(BaseModel):

    tipo: str

    sub_tipo: Optional[str] = None

    equipo: Optional[str] = None

    x: Optional[float] = None
    y: Optional[float] = None

    x2: Optional[float] = None
    y2: Optional[float] = None

    color: Optional[str] = None

    stroke_width: Optional[float] = None

    path: Optional[str] = None



class JugadaCreate(BaseModel):

    nombre: str

    tipo: str

    descripcion: str

    id_usuario: int

    elementos: List[ElementoJugada]
    
    
class ZonePreferences(BaseModel):
    defensa: float
    mediocampo: float
    ataque: float


class RecommendationRequest(BaseModel):
    enfoque: str
    control: str
    situacion: str
    riesgo: str

    usar_zonas: bool = False
    zonas: ZonePreferences | None = None

    cantidad: int

    @model_validator(mode="after")
    def validate_zones(self):

        if self.usar_zonas and self.zonas is None:
            self.zonas = ZonePreferences(
                defensa=33,
                mediocampo=33,
                ataque=34
            )

        return self
    
    
class ResumenDashboard(BaseModel):
    ejercicios:int
    videos:int
    analisis:int
    formaciones:int


class EjercicioReciente(BaseModel):
    id:int
    nombre:str
    fecha:str


class AnalisisReciente(BaseModel):
    id:int
    nombre:str
    fecha:str


class FormacionReciente(BaseModel):
    id:int
    nombre:str
    propia:bool


class TareaDashboard(BaseModel):
    id:int
    texto:str
    completada:bool


class DashboardResponse(BaseModel):

    resumen:ResumenDashboard

    ejerciciosRecientes:list[EjercicioReciente]

    analisisRecientes:list[AnalisisReciente]

    formacionesRecientes:list[FormacionReciente]

    tareas:list[TareaDashboard]
    
class NuevaTarea(BaseModel):

    id_usuario:int

    texto:str
    
class EstadoTarea(BaseModel):

    completada:bool
# -----------------------------
# REGISTRO
# -----------------------------
@app.post("/api/register")
def register(user: UserRegister):

    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    # comprobar email existente
    cursor.execute("""
        SELECT id_usuario
        FROM usuarios
        WHERE email = %s
    """, (user.email,))

    existing = cursor.fetchone()

    if existing:
        cursor.close()
        conn.close()

        return {
            "success": False,
            "message": "Ya existe un usuario con ese correo"
        }

    hashed_password = bcrypt.hashpw(
        user.password.encode("utf-8"),
        bcrypt.gensalt()
    ).decode("utf-8")

    cursor.execute("""
        INSERT INTO usuarios
        (
            nombre,
            email,
            password,
            rol,
            fecha_creacion
        )
        VALUES (%s,%s,%s,%s,NOW())
    """, (
        user.nombre,
        user.email,
        hashed_password,
        user.rol
    ))

    conn.commit()

    user_id = cursor.lastrowid

    cursor.close()
    conn.close()

    return {
        "success": True,
        "message": "Usuario creado correctamente",
        "id_usuario": user_id
    }
# -----------------------------
# LOGIN
# -----------------------------
@app.post("/api/login")
def login(user: UserLogin):

    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    cursor.execute("""
        SELECT *
        FROM usuarios
        WHERE email = %s
    """, (user.email,))

    db_user = cursor.fetchone()

    cursor.close()
    conn.close()

    if not db_user:
        return {
            "success": False,
            "message": "Correo o contraseña incorrectos"
        }

    valid_password = bcrypt.checkpw(
        user.password.encode("utf-8"),
        db_user["password"].encode("utf-8")
    )

    if not valid_password:
        return {
            "success": False,
            "message": "Correo o contraseña incorrectos"
        }

    return {
        "success": True,
        "id_usuario": db_user["id_usuario"],
        "nombre": db_user["nombre"],
        "rol": db_user["rol"]
    }
# -----------------------------
# RECUPERAR CONTRASEÑA
# -----------------------------
@app.post("/api/reset-password")
def reset_password(data: PasswordReset):

    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    # 1. comprobar si el usuario existe
    cursor.execute("""
        SELECT id_usuario
        FROM usuarios
        WHERE email = %s
    """, (data.email,))

    user = cursor.fetchone()

    if not user:
        cursor.close()
        conn.close()
        return {
            "success": False,
            "message": "El correo no está registrado"
        }

    # 2. hashear nueva contraseña
    hashed_password = bcrypt.hashpw(
        data.password.encode("utf-8"),
        bcrypt.gensalt()
    ).decode("utf-8")

    # 3. actualizar contraseña
    cursor.execute("""
        UPDATE usuarios
        SET password = %s
        WHERE email = %s
    """, (hashed_password, data.email))

    conn.commit()
    cursor.close()
    conn.close()

    return {
        "success": True,
        "message": "Contraseña actualizada correctamente"
    }

# -----------------------------
# SUBIR VIDEO
# -----------------------------
def process_video_pipeline(id_video: int, video_path: str, tipo_video: str):

    conn = get_connection()
    cursor = conn.cursor()

    try:
        # -------------------------
        # ESTADO: PROCESANDO
        # -------------------------
        cursor.execute("""
            UPDATE videos
            SET estado_procesamiento=%s
            WHERE id_video=%s
        """, (
            "procesando",
            id_video
        ))
        conn.commit()

        # -------------------------
        # PIPELINE
        # -------------------------
        print("1. Entrando en process_video_pipeline")

        result = run_pipeline(video_path, tipo_video)

        print("2. run_pipeline terminado")

        # -------------------------
        # ACTUALIZAR VIDEO
        # -------------------------
        cursor.execute("""
            UPDATE videos
            SET
                estado_procesamiento=%s,
                ruta_video_procesado=%s,
                miniatura=%s
            WHERE id_video=%s
        """, (
            "completado",
            result["video_url"],
            result["thumbnail"],
            id_video
        ))

        # -------------------------
        # GUARDAR MÉTRICAS
        # -------------------------
        for equipo, datos in result["stats"].items():

            cursor.execute("""
                INSERT INTO metricas_video(
                id_video,
                equipo,
                anchura_media,
                profundidad_media,
                superficie_media,
                distancia_media,
                compacidad_media,
                tipo_fase_predominante
                    )
                VALUES (%s,%s,%s,%s,%s,%s,%s,%s)
                """, (
                id_video,
                equipo,
                datos["anchura_media"],
                datos["profundidad_media"],
                datos["superficie_media"],
                datos["distancia_media"],
                datos["compacidad_media"],
                datos["tipo_fase_predominante"]
))

        # -------------------------
        # GUARDAR JUGADORES
        # -------------------------

        id_jugadores = {}

        for jugador in result["players"].values():
            print(repr(jugador["equipo"]))
            cursor.execute("""
            INSERT INTO jugadores_video(
            id_video,
            id_tracking,
            equipo,
            tipo
            )
            VALUES (%s,%s,%s,%s)
            """, (
            int(id_video),
            int(jugador["tracking_id"]),
            jugador["equipo"],
            jugador["tipo"]
            ))

            id_jugadores[jugador["tracking_key"]] = cursor.lastrowid


        # -------------------------
        # GUARDAR POSICIONES
        # -------------------------

        for posicion in result["positions"]:

            id_jugador = id_jugadores[posicion["tracking_key"]]

            cursor.execute("""
            INSERT INTO posiciones(
            numero_frame,
            id_jugador,
            x,
            y
        )
        VALUES (%s,%s,%s,%s)
        """, (
        int(posicion["frame"]),
        int(id_jugador),
        float(posicion["x"]),
        float(posicion["y"])
        ))
        
        conn.commit()

        print("3. Base de datos actualizada")

    except Exception as e:

        cursor.execute("""
            UPDATE videos
            SET estado_procesamiento=%s
            WHERE id_video=%s
        """, (
            "error",
            id_video
        ))

        conn.commit()
        import traceback
        traceback.print_exc()
        print("Error en pipeline:", e)

    finally:
        cursor.close()
        conn.close()
        
def get_video_metadata(video_path):

    video = cv2.VideoCapture(video_path)

    fps = video.get(cv2.CAP_PROP_FPS)
    total_frames = video.get(cv2.CAP_PROP_FRAME_COUNT)

    width = int(video.get(cv2.CAP_PROP_FRAME_WIDTH))
    height = int(video.get(cv2.CAP_PROP_FRAME_HEIGHT))

    duration = total_frames / fps if fps else 0

    video.release()

    return {
        "fps": round(fps),
        "duracion": duration,
        "frames": int(total_frames),
        "ancho_video": width,
        "alto_video": height
    }        
        

@app.post("/api/upload-video")
async def upload_video(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    title: str = Form(...),
    tags: str = Form(...),
    id_usuario: int = Form(...),
    tipo_video: str = Form(...)
):

    # -----------------------------
    # ASEGURAR DIRECTORIO
    # -----------------------------
    os.makedirs(UPLOAD_DIR, exist_ok=True)

    # -----------------------------
    # NOMBRE ORIGINAL (LIMPIO)
    # -----------------------------
    original_name = Path(file.filename).stem       # fifa-gol
    extension = Path(file.filename).suffix          # .mp4

    safe_original = original_name.replace(" ", "-").lower()

    # -----------------------------
    # NOMBRE FINAL ÚNICO
    # -----------------------------
    unique_name = f"{uuid.uuid4()}_{safe_original}{extension}"

    video_path = os.path.join(UPLOAD_DIR, unique_name)

    # -----------------------------
    # GUARDAR ARCHIVO
    # -----------------------------
    with open(video_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
        
    # Obtener metadata del vídeo
    metadata = get_video_metadata(video_path)
    # -----------------------------
    # INSERT EN BASE DE DATOS
    # -----------------------------
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
    INSERT INTO videos
    (
        id_usuario,
        nombre_archivo,
        ruta,
        duracion,
        fps,
        ancho_video,
        alto_video,
        estado_procesamiento,
        tags,
        tipo_video,
        fecha_subida
    )
    VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,NOW())
    """, (
    id_usuario,
    title,
    video_path,
    metadata["duracion"],
    metadata["fps"],
    metadata["ancho_video"],
    metadata["alto_video"],
    "pendiente",
    tags,
    tipo_video
))

    conn.commit()

    id_video = cursor.lastrowid

    cursor.close()
    conn.close()

    # -----------------------------
    # PROCESAMIENTO ASÍNCRONO
    # -----------------------------
    background_tasks.add_task(
        process_video_pipeline,
        id_video,
        video_path,
        tipo_video   
    )

    # -----------------------------
    # RESPUESTA
    # -----------------------------
    return {
        "success": True,
        "id_video": id_video,
        "estado": "pendiente",
        "ruta": video_path,
        "tipo_video": tipo_video
    }
# -----------------------------
# OBTENER VIDEOS DEL USUARIO
# -----------------------------
@app.get("/api/videos/{id_usuario}")
def get_videos(id_usuario: int):

    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    cursor.execute("""
    SELECT
        id_video,
        id_usuario,
        nombre_archivo,
        ruta,
        ruta_video_procesado,
        duracion,
        fps,
        fecha_subida,
        estado_procesamiento,
        tags,
        tipo_video,
        miniatura
    FROM videos
    WHERE id_usuario = %s
    ORDER BY id_video DESC
    """, (id_usuario,))

    videos = cursor.fetchall()

    cursor.close()
    conn.close()

    for video in videos:

        # Tags
        if video["tags"]:
            video["tags"] = json.loads(video["tags"])
        else:
            video["tags"] = []

        # Fecha
        if video["fecha_subida"]:
            video["fecha_subida"] = video["fecha_subida"].strftime("%d/%m/%Y %H:%M")

    return videos
# -----------------------------
# OBTENER VIDEO
# -----------------------------
@app.get("/api/video/{id_video}")
def get_video(id_video: int):

    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    # -----------------------------
    # DATOS DEL VÍDEO
    # -----------------------------
    cursor.execute("""
        SELECT
            id_video,
            id_usuario,
            nombre_archivo,
            ruta,
            ruta_video_procesado,
            duracion,
            fps,
            fecha_subida,
            estado_procesamiento,
            tags,
            tipo_video,
            miniatura
        FROM videos
        WHERE id_video = %s
    """, (id_video,))

    video = cursor.fetchone()

    if not video:
        cursor.close()
        conn.close()
        return {"success": False}

    # -----------------------------
    # MÉTRICAS
    # -----------------------------
    cursor.execute("""
        SELECT
            equipo,
            anchura_media,
            profundidad_media,
            superficie_media,
            distancia_media,
            compacidad_media,
            tipo_fase_predominante
        FROM metricas_video
        WHERE id_video = %s
    """, (id_video,))

    metricas = cursor.fetchall()

    # Convertir la lista en diccionario
    video["metricas"] = {
        metrica["equipo"]: metrica
        for metrica in metricas
    }

    cursor.close()
    conn.close()

    # -----------------------------
    # TAGS
    # -----------------------------
    video["tags"] = (
        json.loads(video["tags"])
        if video["tags"]
        else []
    )

    # -----------------------------
    # FECHA
    # -----------------------------
    if video["fecha_subida"]:
        video["fecha_subida"] = video["fecha_subida"].strftime("%d/%m/%Y %H:%M")

    return {
        "success": True,
        "video": video
    }
    
# -----------------------------
# THacer tracking para video 2D
# -----------------------------
@app.get("/api/video/{id_video}/tracking")
def get_tracking(id_video: int):

    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    # ----------------------------------
    # VIDEO
    # ----------------------------------

    cursor.execute("""
        SELECT fps
        FROM videos
        WHERE id_video = %s
    """, (id_video,))

    video = cursor.fetchone()

    if not video:

        cursor.close()
        conn.close()

        return {
            "success": False
        }

    # ----------------------------------
    # ENTIDADES
    # ----------------------------------

    cursor.execute("""
        SELECT
            id_jugador,
            id_tracking,
            equipo,
            tipo
        FROM jugadores_video
        WHERE id_video = %s
    """, (id_video,))

    entidades = cursor.fetchall()

    # ----------------------------------
    # POSICIONES
    # ----------------------------------

    cursor.execute("""
        SELECT
            p.numero_frame,
            p.id_jugador,
            p.x,
            p.y
        FROM posiciones p
        INNER JOIN jugadores_video j
            ON p.id_jugador = j.id_jugador
        WHERE j.id_video = %s
        ORDER BY p.numero_frame
    """, (id_video,))

    posiciones = cursor.fetchall()

    cursor.close()
    conn.close()

    return {
        "success": True,
        "fps": video["fps"],
        "entities": entidades,
        "positions": posiciones
    }
    
    
# -----------------------------
# TIPOS DE FORMACION
# -----------------------------

@app.get("/api/formation-types")
def get_formation_types():

    conn = get_connection()

    cursor = conn.cursor(dictionary=True)

    cursor.execute("""
        SELECT DISTINCT tipo_base
        FROM formaciones
    """)

    rows = cursor.fetchall()

    cursor.close()
    conn.close()

    return rows

# -----------------------------
# HACER MAPA DE CALOR
# -----------------------------
@app.get("/api/video/{id_video}/heatmap")
def get_heatmap(
    id_video: int,
    equipo: str | None = Query(default=None)
):

    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    # -------------------------------------
    # Obtener tamaño del vídeo
    # -------------------------------------

    cursor.execute("""
        SELECT
            ancho_video,
            alto_video
        FROM videos
        WHERE id_video=%s
    """, (id_video,))

    video = cursor.fetchone()

    if video is None:
        cursor.close()
        conn.close()

        return {
            "success": False,
            "message": "Vídeo no encontrado"
        }

    # -------------------------------------
    # Obtener posiciones
    # -------------------------------------

    sql = """
        SELECT
            p.x,
            p.y
        FROM posiciones p
        INNER JOIN jugadores_video j
            ON p.id_jugador=j.id_jugador
        WHERE
            j.id_video=%s
            AND j.tipo='jugador'
    """

    params = [id_video]

    if equipo:
        sql += " AND j.equipo=%s"
        params.append(equipo)

    cursor.execute(sql, params)

    posiciones = cursor.fetchall()

    cursor.close()
    conn.close()

    return {
        "success": True,
        "width": video["ancho_video"],
        "height": video["alto_video"],
        "positions": posiciones
    }
    
from collections import defaultdict
from math import hypot
from fastapi import Query

@app.get("/api/video/{id_video}/pass-network")
def get_pass_network(
    id_video: int,
    equipo: str | None = Query(default=None)
):

    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    # -------------------------------------------------------
    # Obtener FPS
    # -------------------------------------------------------

    cursor.execute("""
        SELECT fps
        FROM videos
        WHERE id_video = %s
    """, (id_video,))

    video = cursor.fetchone()
    fps = video["fps"] if video else 25

    # -------------------------------------------------------
    # Obtener posiciones
    # -------------------------------------------------------

    cursor.execute("""
        SELECT
            p.numero_frame,
            p.x,
            p.y,
            j.id_tracking,
            j.tipo,
            j.equipo
        FROM posiciones p
        INNER JOIN jugadores_video j
            ON p.id_jugador = j.id_jugador
        WHERE j.id_video = %s
        ORDER BY p.numero_frame
    """, (id_video,))

    datos = cursor.fetchall()

    cursor.close()
    conn.close()

    if not datos:
        return {
            "success": True,
            "nodes": [],
            "edges": []
        }

    # -------------------------------------------------------
    # Filtrar tracks cortos
    # -------------------------------------------------------

    frames_por_tracking = defaultdict(int)

    for d in datos:
        if d["tipo"] == "jugador":
            frames_por_tracking[d["id_tracking"]] += 1

    MIN_FRAMES = max(30, int(fps * 2))

    # -------------------------------------------------------
    # Agrupar por frame
    # -------------------------------------------------------

    frames = defaultdict(list)

    medias = defaultdict(lambda: {
        "sumx": 0,
        "sumy": 0,
        "count": 0,
        "team": ""
    })

    for d in datos:

        if d["tipo"] != "jugador":
            continue

        if frames_por_tracking[d["id_tracking"]] < MIN_FRAMES:
            continue

        if equipo and d["equipo"] != equipo:
            continue

        frames[d["numero_frame"]].append(d)

        medias[d["id_tracking"]]["sumx"] += d["x"]
        medias[d["id_tracking"]]["sumy"] += d["y"]
        medias[d["id_tracking"]]["count"] += 1
        medias[d["id_tracking"]]["team"] = d["equipo"]

    # -------------------------------------------------------
    # Crear nodos
    # -------------------------------------------------------

    nodes = []

    for tracking, m in medias.items():

        nodes.append({
            "id": tracking,
            "team": m["team"],
            "x": m["sumx"] / m["count"],
            "y": m["sumy"] / m["count"]
        })

    # -------------------------------------------------------
    # Crear conexiones por proximidad
    # -------------------------------------------------------

    MAX_DIST = 65        # Ajustable
    MIN_INTERACCIONES = 10 # Ajustable

    edges = defaultdict(int)

    for jugadores in frames.values():

        for jugador in jugadores:

            mejor = None
            mejor_dist = float("inf")

            for otro in jugadores:

                if jugador["id_tracking"] == otro["id_tracking"]:
                    continue

                if jugador["equipo"] != otro["equipo"]:
                    continue

                d = hypot(
                    jugador["x"] - otro["x"],
                    jugador["y"] - otro["y"]
                )

                if d < mejor_dist:
                    mejor = otro
                    mejor_dist = d

            if mejor is None:
                continue

            if mejor_dist > MAX_DIST:
                continue

            a = jugador["id_tracking"]
            b = mejor["id_tracking"]

            # evitar duplicados
            if a > b:
                a, b = b, a

            edges[(a, b)] += 1

    # -------------------------------------------------------
    # Crear aristas
    # -------------------------------------------------------

    edge_list = []

    for (a, b), n in edges.items():

        if n < MIN_INTERACCIONES:
            continue

        edge_list.append({
            "from": a,
            "to": b,
            "passes": n
        })

    return {
        "success": True,
        "nodes": nodes,
        "edges": edge_list
    }
# -----------------------------
# FORMACIONES
# -----------------------------
@app.get("/api/formations")
def get_formations(
    id_usuario: int,
    tipo: str | None = None,
    origen: str | None = None
):
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    query = """
        SELECT *
        FROM formaciones
        WHERE (id_usuario IS NULL OR id_usuario=%s)
    """

    params = [id_usuario]

    if tipo:
        query += " AND tipo_base=%s"
        params.append(tipo)

    if origen == "predeterminadas":
        query += " AND id_usuario IS NULL"

    elif origen == "personales":
        query += " AND id_usuario=%s"
        params.append(id_usuario)

    query += " ORDER BY id_formacion DESC"

    cursor.execute(query, tuple(params))

    formations = cursor.fetchall()

    cursor.close()
    conn.close()

    return formations
# -----------------------------
# DETALLE FORMACION
# -----------------------------

@app.get("/api/formations/{id_formacion}")
def get_formation(id_formacion: int):

    conn = get_connection()

    cursor = conn.cursor(dictionary=True)

    cursor.execute("""
        SELECT *
        FROM formaciones
        WHERE id_formacion = %s
    """, (id_formacion,))

    formation = cursor.fetchone()

    cursor.execute("""
        SELECT *
        FROM posiciones_formacion
        WHERE id_formacion = %s
    """, (id_formacion,))

    positions = cursor.fetchall()

    formation["posiciones"] = positions

    cursor.close()
    conn.close()

    return formation

# -----------------------------
# CREAR FORMACIÓN
# -----------------------------

@app.post("/api/formations")
def create_formation(data: FormationCreate):

    conn = get_connection()
    cursor = conn.cursor()

    # 1. INSERT formación
    cursor.execute("""
    INSERT INTO formaciones
    (nombre, descripcion, tipo_base,
     indice_ofensivo, indice_defensivo, indice_control, id_usuario)
    VALUES (%s, %s, %s, %s, %s, %s, %s)
""", (
    data.nombre,
    data.descripcion,
    data.tipo_base,
    data.indice_ofensivo,
    data.indice_defensivo,
    data.indice_control,
    data.id_usuario
))

    formation_id = cursor.lastrowid

    # 2. INSERT posiciones
    for p in data.posiciones:

        cursor.execute("""
            INSERT INTO posiciones_formacion
            (id_formacion, rol, equipo, x_relativo, y_relativo)
            VALUES (%s, %s, %s, %s, %s)
        """, (
            formation_id,
            p.role,
            "A",
            p.x,
            p.y
        ))

    conn.commit()
    cursor.close()
    conn.close()

    return {
        "message": "Formación creada correctamente",
        "id_formacion": formation_id
    }

# -----------------------------
# BORRAR UNA FORMACIÓN 
# -----------------------------
@app.delete("/api/formations/{id_formacion}")
def delete_formation(id_formacion: int):

    conn = get_connection()
    cursor = conn.cursor()

    # borrar posiciones primero
    cursor.execute("""
        DELETE FROM posiciones_formacion
        WHERE id_formacion = %s
    """, (id_formacion,))

    # borrar formación
    cursor.execute("""
        DELETE FROM formaciones
        WHERE id_formacion = %s
    """, (id_formacion,))

    conn.commit()
    cursor.close()
    conn.close()

    return {"success": True}

# -----------------------------
# EDITAR UNA FORMACIÓN DE UN USUARIO 
# -----------------------------
@app.put("/api/formations/{id_formacion}")
def update_formation(id_formacion: int, data: FormationCreate):

    conn = get_connection()
    cursor = conn.cursor()

    # actualizar formación
    cursor.execute("""
        UPDATE formaciones
        SET nombre=%s,
            descripcion=%s,
            tipo_base=%s,
            indice_ofensivo=%s,
            indice_defensivo=%s,
            indice_control=%s
        WHERE id_formacion=%s
    """, (
        data.nombre,
        data.descripcion,
        data.tipo_base,
        data.indice_ofensivo,
        data.indice_defensivo,
        data.indice_control,
        id_formacion
    ))

    # borrar posiciones antiguas
    cursor.execute("""
        DELETE FROM posiciones_formacion
        WHERE id_formacion=%s
    """, (id_formacion,))

    # insertar nuevas posiciones
    for p in data.posiciones:
        cursor.execute("""
            INSERT INTO posiciones_formacion
            (id_formacion, rol, equipo, x_relativo, y_relativo)
            VALUES (%s,%s,%s,%s,%s)
        """, (
            id_formacion,
            p.role,
            "A",
            p.x,
            p.y
        ))

    conn.commit()
    cursor.close()
    conn.close()

    return {"success": True}

# -----------------------------
# OBTENER USUARIO ACTUAL
# -----------------------------
@app.get("/api/user/{id_usuario}")
def get_user(id_usuario: int):

    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    cursor.execute("""
        SELECT id_usuario, nombre, email, rol, fecha_creacion, imagen
        FROM usuarios
        WHERE id_usuario = %s
    """, (id_usuario,))

    user = cursor.fetchone()

    cursor.close()
    conn.close()

    if not user:
        return {"success": False}

    return {"success": True, "user": user}

@app.post("/api/user/{id_usuario}/image")
async def upload_user_image(id_usuario: int, file: UploadFile = File(...)):

    import os
    import uuid

    # carpeta donde guardar imágenes
    upload_dir = "uploads/usuarios"
    os.makedirs(upload_dir, exist_ok=True)

    # nombre único
    filename = f"{uuid.uuid4()}.jpg"

    # 🚨 ruta en formato web (NO os.path.join)
    file_path = f"{upload_dir}/{filename}"

    # guardar archivo físicamente
    with open(file_path, "wb") as buffer:
        buffer.write(await file.read())

    # ruta que se guarda en BD (URL limpia)
    db_path = f"/{upload_dir}/{filename}".replace("\\", "/")

    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
        UPDATE usuarios
        SET imagen = %s
        WHERE id_usuario = %s
    """, (db_path, id_usuario))

    conn.commit()
    cursor.close()
    conn.close()

    return {"success": True, "image": db_path}


@app.get("/api/user-stats/{id_usuario}")
def get_user_stats(id_usuario: int):

    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    # ================= FORMACIONES =================

    cursor.execute("""
        SELECT COUNT(*) total
        FROM formaciones
        WHERE id_usuario=%s
    """,(id_usuario,))
    total_formaciones = cursor.fetchone()["total"]

    cursor.execute("""
        SELECT tipo_base, COUNT(*) c
        FROM formaciones
        WHERE id_usuario=%s
        GROUP BY tipo_base
        ORDER BY c DESC
        LIMIT 1
    """,(id_usuario,))
    top_formacion = cursor.fetchone()

    # ================= EJERCICIOS =================

    cursor.execute("""
        SELECT COUNT(*) total
        FROM ejercicios_entrenamiento
        WHERE id_usuario=%s
    """,(id_usuario,))
    total_ejercicios = cursor.fetchone()["total"]

    cursor.execute("""
        SELECT tipo, COUNT(*) c
        FROM ejercicios_entrenamiento
        WHERE id_usuario=%s
        GROUP BY tipo
        ORDER BY c DESC
        LIMIT 1
    """,(id_usuario,))
    top_ejercicio = cursor.fetchone()

    # ================= JUGADAS =================

    cursor.execute("""
        SELECT COUNT(*) total
        FROM jugadas_manual
        WHERE id_usuario=%s
    """,(id_usuario,))
    total_jugadas = cursor.fetchone()["total"]

    cursor.execute("""
        SELECT tipo, COUNT(*) c
        FROM jugadas_manual
        WHERE id_usuario=%s
        GROUP BY tipo
        ORDER BY c DESC
        LIMIT 1
    """,(id_usuario,))
    top_jugada = cursor.fetchone()

    # ================= VÍDEOS =================

    cursor.execute("""
        SELECT COUNT(*) total
        FROM videos
        WHERE id_usuario=%s
    """,(id_usuario,))
    total_videos = cursor.fetchone()["total"]

    cursor.execute("""
        SELECT tipo_video, COUNT(*) c
        FROM videos
        WHERE id_usuario=%s
        GROUP BY tipo_video
        ORDER BY c DESC
        LIMIT 1
    """,(id_usuario,))
    top_video = cursor.fetchone()

    cursor.close()
    conn.close()

    return {

        "formaciones": {
            "total": total_formaciones,
            "top_tipo": top_formacion["tipo_base"] if top_formacion else "-"
        },

        "ejercicios": {
            "total": total_ejercicios,
            "top_tipo": top_ejercicio["tipo"] if top_ejercicio else "-"
        },

        "jugadas": {
            "total": total_jugadas,
            "top_tipo": top_jugada["tipo"] if top_jugada else "-"
        },

        "videos": {
            "total": total_videos,
            "top_tipo": top_video["tipo_video"] if top_video else "-"
        }

    }
# -----------------------------
# GUARDAR EJERCICIO
# -----------------------------
@app.post("/api/ejercicios")
def create_ejercicio(data: EjercicioCreate):

    conn = get_connection()
    cursor = conn.cursor()

    print("📥 RECIBIDO EJERCICIO:", data.nombre)
    print("📦 ELEMENTOS RECIBIDOS:", len(data.elementos))
    cursor.execute(
    "SELECT id_usuario FROM usuarios WHERE id_usuario = %s",
    (data.id_usuario,)
)

    if not cursor.fetchone():
        raise ValueError(f"Usuario {data.id_usuario} no existe")
    cursor.execute("""
        INSERT INTO ejercicios_entrenamiento
        (id_usuario, nombre, descripcion, objetivos, beneficios, tipo, duracion_min, creado_en)
        VALUES (%s,%s,%s,%s,%s,%s,%s,NOW())
    """, (
        data.id_usuario,
        data.nombre,
        data.descripcion,
        data.objetivos,
        data.beneficios,
        data.tipo,
        data.duracion_min
    ))

    id_ejercicio = cursor.lastrowid

    print("🆔 ID EJERCICIO:", id_ejercicio)

    for el in data.elementos:
        cursor.execute("""
            INSERT INTO elementos_ejercicios
            (id_ejercicio, tipo, sub_tipo, equipo, x, y, x2, y2, color, stroke_width, path)
            VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)
        """, (
            id_ejercicio,
            el.tipo,
            el.sub_tipo,
            el.equipo,
            el.x,
            el.y,
            el.x2,
            el.y2,
            el.color,
            el.stroke_width,
            el.path,
        ))

    conn.commit()

    print("✅ INSERT EJERCICIO OK")

    # DEBUG FINAL (esto es CLAVE)
    cursor.execute("SELECT COUNT(*) FROM ejercicios_entrenamiento")
    print("TOTAL EJERCICIOS EN BD:", cursor.fetchone())

    cursor.close()
    conn.close()

    return {"success": True, "id_ejercicio": id_ejercicio}

@app.get("/api/ejercicios/{id_usuario}")
def get_ejercicios_usuario(id_usuario: int):

    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    cursor.execute("""
    SELECT
        e.*,

        COUNT(el.id_elemento) AS num_elementos,

        COALESCE(
    SUM(
        CASE
            WHEN el.tipo='player' THEN 1
            ELSE 0
        END
    ),0
) AS num_jugadores,

COALESCE(
    SUM(
        CASE
            WHEN el.tipo='material' THEN 1
            ELSE 0
        END
    ),0
) AS num_materiales

    FROM ejercicios_entrenamiento e

    LEFT JOIN elementos_ejercicios el
        ON e.id_ejercicio = el.id_ejercicio

    WHERE e.id_usuario = %s

    GROUP BY e.id_ejercicio

    ORDER BY e.creado_en DESC
""", (id_usuario,))
    ejercicios = cursor.fetchall()

    cursor.close()
    conn.close()

    return ejercicios

@app.get("/api/ejercicios/detalle/{id_ejercicio}")
def get_ejercicio_detalle(id_ejercicio: int):

    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    cursor.execute("""
        SELECT *
        FROM ejercicios_entrenamiento
        WHERE id_ejercicio = %s
    """, (id_ejercicio,))

    ejercicio = cursor.fetchone()

    cursor.execute("""
        SELECT *
        FROM elementos_ejercicios
        WHERE id_ejercicio = %s
    """, (id_ejercicio,))

    ejercicio["elementos"] = cursor.fetchall()

    cursor.close()
    conn.close()

    return ejercicio

@app.delete("/api/ejercicios/{id_ejercicio}")
def delete_ejercicio(id_ejercicio: int):

    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("DELETE FROM elementos_ejercicios WHERE id_ejercicio=%s", (id_ejercicio,))
    cursor.execute("DELETE FROM ejercicios_entrenamiento WHERE id_ejercicio=%s", (id_ejercicio,))

    conn.commit()
    cursor.close()
    conn.close()

    return {"success": True}

@app.put("/api/ejercicios/{id_ejercicio}")
def update_ejercicio(id_ejercicio: int, data: EjercicioCreate):

    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
        UPDATE ejercicios_entrenamiento
        SET nombre=%s,
            descripcion=%s,
            objetivos=%s,
            beneficios=%s,
            tipo=%s,
            duracion_min=%s
        WHERE id_ejercicio=%s
    """, (
        data.nombre,
        data.descripcion,
        data.objetivos,
        data.beneficios,
        data.tipo,
        data.duracion_min,
        id_ejercicio
    ))

    cursor.execute(
        "DELETE FROM elementos_ejercicios WHERE id_ejercicio=%s",
        (id_ejercicio,)
    )

    for el in data.elementos:

        cursor.execute("""
            INSERT INTO elementos_ejercicios
            (id_ejercicio, tipo, sub_tipo, equipo, x, y, x2, y2, color, stroke_width, path)
            VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)
        """, (
            id_ejercicio,
            el.tipo,
            getattr(el, "sub_tipo", None),
            getattr(el, "equipo", None),
            getattr(el, "x", None),
            getattr(el, "y", None),
            getattr(el, "x2", None),
            getattr(el, "y2", None),
            getattr(el, "color", None),
            getattr(el, "stroke_width", None),
            getattr(el, "path", None),
        ))

    conn.commit()
    cursor.close()
    conn.close()

    return {"success": True}

# -----------------------------
# RECOMENDAR FORMACIONES
# -----------------------------
@app.post("/api/formations/recommend")
def recommend_formations_endpoint(
    request: RecommendationRequest
):
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    # Obtener todas las formaciones
    cursor.execute("""
        SELECT *
        FROM formaciones
    """)

    formations = cursor.fetchall()
    normalized_zones = None

    
    # Obtener posiciones de cada formación
    for formation in formations:

        cursor.execute("""
            SELECT *
            FROM posiciones_formacion
            WHERE id_formacion = %s
        """, (
            formation["id_formacion"],
        ))

        formation["posiciones"] = cursor.fetchall()

    cursor.close()
    conn.close()

    return recommend_formations(
        formations,
        request
    )
    
 
## DASHBOARD
@app.get("/api/dashboard/{id_usuario}")
def get_dashboard(id_usuario: int):

    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    # ==========================
    # RESUMEN
    # ==========================

    cursor.execute("""
        SELECT COUNT(*) total
        FROM ejercicios_entrenamiento
        WHERE id_usuario=%s
    """, (id_usuario,))
    ejercicios = cursor.fetchone()["total"]

    cursor.execute("""
        SELECT COUNT(*) total
        FROM videos
        WHERE id_usuario=%s
    """, (id_usuario,))
    videos = cursor.fetchone()["total"]

    cursor.execute("""
    SELECT COUNT(DISTINCT m.id_video) total
    FROM metricas_video m
    INNER JOIN videos v
        ON m.id_video = v.id_video
    WHERE v.id_usuario = %s
""", (id_usuario,))

    analisis = cursor.fetchone()["total"]

    cursor.execute("""
        SELECT COUNT(*) total
        FROM formaciones
        WHERE id_usuario=%s
    """, (id_usuario,))
    formaciones = cursor.fetchone()["total"]

    # ==========================
    # ÚLTIMOS EJERCICIOS
    # ==========================

    cursor.execute("""
        SELECT
            id_ejercicio,
            nombre,
            tipo,
            creado_en
        FROM ejercicios_entrenamiento
        WHERE id_usuario=%s
        ORDER BY creado_en DESC
        LIMIT 5
    """, (id_usuario,))

    ejercicios_recientes = []

    for e in cursor.fetchall():

        ejercicios_recientes.append({

            "id": e["id_ejercicio"],

            "nombre": e["nombre"],
            "tipo": e["tipo"],
            "fecha": e["creado_en"].strftime("%d/%m/%Y")

        })

    # ==========================
    # ÚLTIMOS ANÁLISIS
    # ==========================

    cursor.execute("""
    SELECT
        v.id_video,
        v.nombre_archivo,
        v.fecha_subida,
        v.tags
    FROM videos v
    WHERE v.id_usuario = %s
    AND EXISTS (
        SELECT 1
        FROM metricas_video m
        WHERE m.id_video = v.id_video
    )
    ORDER BY v.fecha_subida DESC
    LIMIT 3
""", (id_usuario,))

    analisis_recientes = []
    tags = []

   
    for a in cursor.fetchall():
        if a["tags"]:
            try:
                tags = json.loads(a["tags"])
            except:
                tags = []
                
        analisis_recientes.append({

            "id": a["id_video"],

            "nombre": a["nombre_archivo"],
            "fecha": a["fecha_subida"].strftime("%d/%m/%Y"),
            "tags": tags[:3]

        })
    cursor.execute("""
    SELECT COUNT(*) total
    FROM jugadas_manual
    WHERE id_usuario=%s
""",(id_usuario,))

    jugadas = cursor.fetchone()["total"]
    # ==========================
    # ÚLTIMAS FORMACIONES
    # ==========================
    cursor.execute("""
        SELECT
        id_formacion,
        tipo_base,
        nombre,
        id_usuario
    FROM formaciones
    WHERE id_usuario=%s
    ORDER BY id_formacion DESC
    LIMIT 3
    """, (id_usuario,))

    formaciones_recientes = []

    for f in cursor.fetchall():

        formaciones_recientes.append({

            "id": f["id_formacion"],

            "nombre": f["nombre"],
            "tipo": f["tipo_base"],
            "propia": f["id_usuario"] is not None

        })

    # ==========================
    # CHECKLIST
    # ==========================

    cursor.execute("""
        SELECT
            id_tarea,
            texto,
            completada
        FROM checklist_usuario
        WHERE id_usuario=%s
        ORDER BY completada ASC,
                 fecha_creacion DESC
    """, (id_usuario,))

    tareas = []

    for t in cursor.fetchall():

        tareas.append({

            "id": t["id_tarea"],

            "texto": t["texto"],

            "completada": bool(t["completada"])

        })

    cursor.close()
    conn.close()

    return {

        "resumen":{

            "ejercicios": ejercicios,

            "videos": videos,

            "analisis": analisis,

            "formaciones": formaciones,
            "jugadas": jugadas

        },

        "ejerciciosRecientes": ejercicios_recientes,

        "analisisRecientes": analisis_recientes,

        "formacionesRecientes": formaciones_recientes,

        "tareas": tareas

    }
@app.post("/api/dashboard/tareas")
def nueva_tarea(data:NuevaTarea):

    conn=get_connection()

    cursor=conn.cursor()

    cursor.execute("""

        INSERT INTO checklist_usuario

        (id_usuario,texto)

        VALUES(%s,%s)

    """,(data.id_usuario,data.texto))

    conn.commit()

    cursor.close()

    conn.close()

    return {"success":True}


@app.put("/api/dashboard/tareas/{id_tarea}")
def actualizar_tarea(id_tarea:int,data:EstadoTarea):

    conn=get_connection()

    cursor=conn.cursor()

    cursor.execute("""

        UPDATE checklist_usuario

        SET completada=%s

        WHERE id_tarea=%s

    """,(data.completada,id_tarea))

    conn.commit()

    cursor.close()

    conn.close()

    return {"success":True}

@app.delete("/api/dashboard/tareas/{id_tarea}")
def borrar_tarea(id_tarea:int):

    conn=get_connection()

    cursor=conn.cursor()

    cursor.execute("""

        DELETE FROM checklist_usuario

        WHERE id_tarea=%s

    """,(id_tarea,))

    conn.commit()

    cursor.close()

    conn.close()

    return {"success":True}


@app.get("/api/dashboard/resumen/{id_usuario}")
def resumen_dashboard(id_usuario:int):

    conn=get_connection()

    cursor=conn.cursor(dictionary=True)

    cursor.execute("""
        SELECT COUNT(*) total
        FROM ejercicios_entrenamiento
        WHERE id_usuario=%s
    """,(id_usuario,))
    ejercicios=cursor.fetchone()["total"]

    cursor.execute("""
        SELECT COUNT(*) total
        FROM videos
        WHERE id_usuario=%s
    """,(id_usuario,))
    videos=cursor.fetchone()["total"]

    cursor.execute("""
        SELECT COUNT(*) total
        FROM metricas_video m
        INNER JOIN videos v
        ON m.id_video=v.id_video
        WHERE v.id_usuario=%s
    """,(id_usuario,))
    analisis=cursor.fetchone()["total"]

    cursor.execute("""
        SELECT COUNT(*) total
        FROM formaciones
        WHERE id_usuario=%s
    """,(id_usuario,))
    formaciones=cursor.fetchone()["total"]
    
    cursor.execute("""
        SELECT COUNT(*) total
        FROM jugadas_manual
        WHERE id_usuario=%s
    """,(id_usuario,))
    jugadas=cursor.fetchone()["total"]

    cursor.close()

    conn.close()

    return{
        "ejercicios":ejercicios,
        "videos":videos,
        "analisis":analisis,
        "formaciones":formaciones,
        "jugadas":jugadas
    }
    
from collections import defaultdict

@app.get("/api/video/{id_video}/frames")
def get_video_frames(id_video: int):

    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    # -------------------------
    # FPS
    # -------------------------

    cursor.execute("""
        SELECT fps, ancho_video, alto_video
        FROM videos
        WHERE id_video=%s
    """,(id_video,))

    video = cursor.fetchone()

    if video:
        fps = video["fps"]
        ancho_video = video["ancho_video"]
        alto_video = video["alto_video"]
    else:
        fps = 25
        ancho_video = 0
        alto_video = 0
    # -------------------------
    # Posiciones
    # -------------------------

    cursor.execute("""
        SELECT
            p.numero_frame,
            p.x,
            p.y,
            j.id_tracking,
            j.tipo,
            j.equipo
        FROM posiciones p
        INNER JOIN jugadores_video j
            ON p.id_jugador=j.id_jugador
        WHERE j.id_video=%s
        ORDER BY p.numero_frame
    """,(id_video,))

    datos = cursor.fetchall()

    cursor.close()
    conn.close()

    frames = defaultdict(list)

    for d in datos:

        frames[d["numero_frame"]].append({

            "id": d["id_tracking"],

            "tipo": d["tipo"],

            "equipo": d["equipo"],

            "x": d["x"],

            "y": d["y"]

        })

    total_frames = max(frames.keys()) if frames else 0

    return {
        "success": True,
        "fps": fps,
        "width": ancho_video,
        "height": alto_video,
        "totalFrames": total_frames,
        "frames": frames
    }
    
    
# -----------------------------
# CREAR JUGADA MANUAL
# -----------------------------

@app.post("/api/jugadas")
def crear_jugada(jugada: JugadaCreate):


    conn = get_connection()

    cursor = conn.cursor()


    # Crear jugada principal

    cursor.execute("""
        INSERT INTO jugadas_manual
        (
            nombre,
            tipo,
            descripcion,
            id_usuario
        )

        VALUES (%s,%s,%s,%s)

    """, (

        jugada.nombre,

        jugada.tipo,

        jugada.descripcion,

        jugada.id_usuario

    ))


    conn.commit()


    id_jugada = cursor.lastrowid



    # Guardar elementos

    for elemento in jugada.elementos:


        cursor.execute("""

            INSERT INTO elementos_jugada
            (
                id_jugada,
                tipo,
                sub_tipo,
                equipo,
                x,
                y,
                x2,
                y2,
                color,
                stroke_width,
                path
            )

            VALUES
            (
                %s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s
            )

        """,
        (

            id_jugada,

            elemento.tipo,

            elemento.sub_tipo,

            elemento.equipo,

            elemento.x,

            elemento.y,

            elemento.x2,

            elemento.y2,

            elemento.color,

            elemento.stroke_width,

            elemento.path

        ))



    conn.commit()


    cursor.close()

    conn.close()



    return {

        "success":True,

        "id_jugada":id_jugada

    }
    
    # -----------------------------
# OBTENER JUGADA
# -----------------------------

@app.get("/api/jugadas/{id_usuario}")
def listar_jugadas(id_usuario:int):

    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    cursor.execute("""
        SELECT 
            j.id_jugada,
            j.nombre,
            j.tipo,
            j.descripcion,

            COUNT(e.id_elemento) AS num_elementos,

            COALESCE(
 SUM(
  CASE 
   WHEN e.tipo='player' THEN 1
   ELSE 0
  END
 ),0
) AS num_jugadores

        FROM jugadas_manual j

        LEFT JOIN elementos_jugada e
        ON j.id_jugada=e.id_jugada

        WHERE j.id_usuario=%s

        GROUP BY j.id_jugada

    """,(id_usuario,))


    data=cursor.fetchall()

    cursor.close()
    conn.close()

    return data

@app.get("/api/jugadas/detalle/{id_jugada}")
def detalle_jugada(id_jugada:int):

    conn=get_connection()
    cursor=conn.cursor(dictionary=True)


    cursor.execute("""
        SELECT *
        FROM jugadas_manual
        WHERE id_jugada=%s
    """,(id_jugada,))


    jugada=cursor.fetchone()


    cursor.execute("""
        SELECT *
        FROM elementos_jugada
        WHERE id_jugada=%s
    """,(id_jugada,))


    elementos=cursor.fetchall()


    jugada["elementos"]=elementos


    cursor.close()
    conn.close()


    return jugada


@app.delete("/api/jugadas/{id_jugada}")
def borrar_jugada(id_jugada:int):

    conn=get_connection()
    cursor=conn.cursor()


    cursor.execute("""
        DELETE FROM elementos_jugada
        WHERE id_jugada=%s
    """,(id_jugada,))


    cursor.execute("""
        DELETE FROM jugadas_manual
        WHERE id_jugada=%s
    """,(id_jugada,))


    conn.commit()


    cursor.close()
    conn.close()


    return {
        "success":True
    }
    
    
@app.put("/api/jugadas/{id_jugada}")
def actualizar_jugada(id_jugada:int, jugada:JugadaCreate):

    conn = get_connection()
    cursor = conn.cursor()


    # Actualizar datos principales

    cursor.execute("""
        UPDATE jugadas_manual
        SET
            nombre=%s,
            tipo=%s,
            descripcion=%s
        WHERE id_jugada=%s
    """,
    (
        jugada.nombre,
        jugada.tipo,
        jugada.descripcion,
        id_jugada
    ))



    # borrar elementos antiguos

    cursor.execute("""
        DELETE FROM elementos_jugada
        WHERE id_jugada=%s
    """,
    (
        id_jugada,
    ))

    cursor.execute("""
    DELETE FROM evaluacion_jugada
    WHERE id_jugada=%s
""",
(
    id_jugada,
))

    # insertar elementos nuevos

    for elemento in jugada.elementos:
        
        cursor.execute("""
            INSERT INTO elementos_jugada
            (
                id_jugada,
                tipo,
                sub_tipo,
                equipo,
                x,
                y,
                x2,
                y2,
                color,
                stroke_width,
                path
            )

            VALUES
            (
                %s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s
            )

        """,
        (
            id_jugada,
            elemento.tipo,
            elemento.sub_tipo,
            elemento.equipo,
            elemento.x,
            elemento.y,
            elemento.x2,
            elemento.y2,
            elemento.color,
            elemento.stroke_width,
            elemento.path
        ))


    conn.commit()

    cursor.close()
    conn.close()


    return {
        "success":True,
        "id_jugada":id_jugada
    }
    
    
@app.get("/api/jugadas/{id_jugada}/metricas")
def obtener_metricas_jugada(id_jugada: int):

    conn = get_connection()

    cursor = conn.cursor(
    dictionary=True,
    buffered=True
     )

    # -------------------------------
    # ¿Ya existen?
    # -------------------------------

    cursor.execute("""
        SELECT *
        FROM evaluacion_jugada
        WHERE id_jugada=%s
    """,
    (
        id_jugada,
    ))

    metricas = cursor.fetchall()

    if len(metricas) > 0:

        metricas_formateadas = {}

        for m in metricas:
            metricas_formateadas[m["equipo"]] = {
            "anchura": m["anchura"],
            "profundidad": m["profundidad"],
            "superficie": m["superficie"],
            "indice_ofensivo": m["indice_ofensivo"],
            "indice_defensivo": m["indice_defensivo"]
            }

        cursor.close()
        conn.close()

        return {
        "success": True,
        "metricas": metricas_formateadas
        }

    # -------------------------------
    # No existen -> calcular
    # -------------------------------

    cursor.execute("""
        SELECT
            equipo,
            x,
            y
        FROM elementos_jugada
        WHERE id_jugada=%s
        AND tipo='player'
    """,
    (
        id_jugada,
    ))

    jugadores = cursor.fetchall()
    print("JUGADORES:")
    for j in jugadores:
        print(j)

    if len(jugadores) == 0:

        cursor.close()
        conn.close()

        raise HTTPException(
            status_code=400,
            detail="La jugada no tiene jugadores."
        )

    calculadora = JugadaMetrics()

    resultados = calculadora.calculate(jugadores)

    # -------------------------------
    # Guardar
    # -------------------------------
    print(resultados)
    for equipo, datos in resultados.items():

        cursor.execute("""
            INSERT INTO evaluacion_jugada
            (
                id_jugada,
                equipo,
                anchura,
                profundidad,
                superficie,
                indice_ofensivo,
                indice_defensivo
            )
            VALUES
            (
                %s,%s,%s,%s,%s,%s,%s
            )
        """,
        (
            id_jugada,
            equipo,
            datos["anchura"],
            datos["profundidad"],
            datos["superficie"],
            datos["indice_ofensivo"],
            datos["indice_defensivo"]
        ))

    conn.commit()

    # -------------------------------
    # Leer lo recién guardado
    # -------------------------------

    cursor.execute("""
    SELECT *
    FROM evaluacion_jugada
    WHERE id_jugada=%s
""",
(
    id_jugada,
))

    metricas = cursor.fetchall()

    metricas_formateadas = {}

    for m in metricas:
        metricas_formateadas[m["equipo"]] = {
        "anchura": m["anchura"],
        "profundidad": m["profundidad"],
        "superficie": m["superficie"],
        "indice_ofensivo": m["indice_ofensivo"],
        "indice_defensivo": m["indice_defensivo"]
    }

    cursor.close()
    conn.close()

    return {
    "success": True,
    "metricas": metricas_formateadas
    }