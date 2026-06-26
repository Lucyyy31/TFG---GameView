from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from recommendation_service import recommend_formations

import shutil
import os

from database import get_connection
from pipeline import run_pipeline

from pydantic import BaseModel, EmailStr, model_validator
from typing import List
from datetime import datetime
import bcrypt

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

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


class EjercicioCreate(BaseModel):
    nombre: str
    descripcion: str
    objetivos: str
    beneficios: str
    tipo: str
    duracion_min: int
    id_usuario: int

    jugadores: List[JugadorEjercicio]
    materiales: List[MaterialEjercicio]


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

@app.post("/api/upload-video")
async def upload_video(file: UploadFile = File(...)):

    video_path = os.path.join(
        UPLOAD_DIR,
        file.filename
    )

    with open(video_path, "wb") as buffer:
        shutil.copyfileobj(
            file.file,
            buffer
        )

    try:

        result = run_pipeline(video_path)

        return {
            "message": "Procesado correctamente",
            "stats": result["stats"],
            "video_url": result["video_url"],
            "field_url": result["field_url"]
        }

    except Exception as e:

        return {
            "message": "Error",
            "error": str(e)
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
# FORMACIONES
# -----------------------------

@app.get("/api/formations")
def get_formations(tipo=None, id_usuario: int = None):

    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    base_query = """
        SELECT *
        FROM formaciones
        WHERE id_usuario IS NULL OR id_usuario = %s
    """

    params = [id_usuario]

    if tipo:
        base_query += " AND tipo_base = %s"
        params.append(tipo)

    cursor.execute(base_query, tuple(params))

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
        SELECT id_usuario, nombre, email, rol, fecha_creacion
        FROM usuarios
        WHERE id_usuario = %s
    """, (id_usuario,))

    user = cursor.fetchone()

    cursor.close()
    conn.close()

    if not user:
        return {"success": False}

    return {"success": True, "user": user}



@app.get("/api/user-stats/{id_usuario}")
def get_user_stats(id_usuario: int):

    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    # total formaciones
    cursor.execute("""
        SELECT COUNT(*) as total
        FROM formaciones
        WHERE id_usuario = %s
    """, (id_usuario,))
    total = cursor.fetchone()["total"]

    # tipo más usado
    cursor.execute("""
        SELECT tipo_base, COUNT(*) as c
        FROM formaciones
        WHERE id_usuario = %s
        GROUP BY tipo_base
        ORDER BY c DESC
        LIMIT 1
    """, (id_usuario,))
    top = cursor.fetchone()

    cursor.close()
    conn.close()

    return {
        "total_formaciones": total,
        "top_tipo": top["tipo_base"] if top else None
    }

# -----------------------------
# GUARDAR EJERCICIO
# -----------------------------
@app.post("/api/ejercicios")
def create_ejercicio(data: EjercicioCreate):

    conn = get_connection()
    cursor = conn.cursor()

    # 1. INSERT ejercicio principal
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

    # 2. INSERT jugadores
    for j in data.jugadores:
        cursor.execute("""
            INSERT INTO jugadores_ejercicios
            (id_ejercicio, rol, equipo, x_inicial, y_inicial)
            VALUES (%s,%s,%s,%s,%s)
        """, (
            id_ejercicio,
            j.rol,
            j.equipo,
            j.x_inicial,
            j.y_inicial
        ))

    # 3. INSERT materiales
    for m in data.materiales:
        cursor.execute("""
            INSERT INTO materiales_ejercicios
            (id_ejercicio, nombre_material, cantidad)
            VALUES (%s,%s,%s)
        """, (
            id_ejercicio,
            m.nombre_material,
            m.cantidad
        ))

    conn.commit()
    cursor.close()
    conn.close()

    return {
        "success": True,
        "id_ejercicio": id_ejercicio
    }

@app.get("/user-exercise-stats/{id_usuario}")
def get_user_exercise_stats(id_usuario: int):

    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    # total ejercicios
    cursor.execute("""
        SELECT COUNT(*) as total
        FROM ejercicios_entrenamiento
        WHERE id_usuario = %s
    """, (id_usuario,))
    total = cursor.fetchone()["total"]

    # tipo más usado (si tienes columna tipo)
    cursor.execute("""
        SELECT tipo, COUNT(*) as c
        FROM ejercicios_entrenamiento
        WHERE id_usuario = %s
        GROUP BY tipo
        ORDER BY c DESC
        LIMIT 1
    """, (id_usuario,))
    top = cursor.fetchone()

    cursor.close()
    conn.close()

    return {
        "total_ejercicios": total,
        "top_tipo": top["tipo"] if top else None
    }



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