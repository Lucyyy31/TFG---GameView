import copy
# =====================================================
# ROLES POR ZONAS
# =====================================================

DEFENSA_ROLES = {
    "LB", "RB", "CB", "LWB", "RWB"
}

MEDIOCAMPO_ROLES = {
    "CDM", "CM", "CAM", "LM", "RM"
}

ATAQUE_ROLES = {
    "LW", "RW", "LF", "RF", "CF", "ST"
}


# =====================================================
# CACHE DE FORMACIONES (OPTIMIZACIÓN)
# =====================================================

FORMATION_CACHE = {}

def get_f(f, key, default=0):
    if isinstance(f, dict):
        return f.get(key, default)
    return getattr(f, key, default)

def get_rol(p):
    return getattr(p, "rol", None) if hasattr(p, "rol") else p.get("rol")

def cache_formations(formations):
    global FORMATION_CACHE

    for f in formations:
        fid = f["id_formacion"]

        if fid not in FORMATION_CACHE:
            FORMATION_CACHE[fid] = copy.deepcopy(f)


def get_cached_formation(formation):

    fid = formation["id_formacion"]

    if fid not in FORMATION_CACHE:
        FORMATION_CACHE[fid] = copy.deepcopy(formation)

    cached = copy.deepcopy(FORMATION_CACHE[fid])

    return copy.deepcopy({
    **cached,
    "posiciones": formation.get("posiciones") or cached.get("posiciones", [])
})
# =====================================================
# PERFIL USUARIO
# =====================================================

def build_user_profile(request):

    enfoque_map = {
        "Ofensivo": (0.90, 0.20),
        "Equilibrado": (0.50, 0.50),
        "Defensivo": (0.20, 0.90)
    }

    ofensivo, defensivo = enfoque_map.get(request.enfoque, (0.50, 0.50))

    control_map = {
        "Baja": 0.25,
        "Media": 0.50,
        "Alta": 0.90
    }

    control = control_map.get(request.control, 0.50)

    # ==========================
    # Situación
    # ==========================

    if request.situacion == "Necesito marcar":
        ofensivo += 0.15
        defensivo -= 0.10

    elif request.situacion == "Mantener resultado":
        defensivo += 0.15
        ofensivo -= 0.10

    # ==========================
    # Riesgo
    # ==========================

    if request.riesgo == "Alto":
        ofensivo += 0.10
        control -= 0.05

    elif request.riesgo == "Bajo":
        defensivo += 0.10
        control += 0.05

    # ==========================
    # Clamp final (única verdad)
    # ==========================

    ofensivo = max(0, min(1, ofensivo))
    defensivo = max(0, min(1, defensivo))
    control = max(0, min(1, control))

    return {
        "ofensivo": round(ofensivo, 4),
        "defensivo": round(defensivo, 4),
        "control": round(control, 4)
    }
# =====================================================
# SCORE TÁCTICO (con ponderación dinámica)
# =====================================================

def calculate_tactical_score(profile, formation, request):

    # 🔥 PONDERACIÓN DINÁMICA SEGÚN USUARIO
    base_weights = {
        "ofensivo": 0.40,
        "defensivo": 0.40,
        "control": 0.20
    }

    if request.enfoque == "Ofensivo":
        base_weights["ofensivo"] += 0.10
        base_weights["defensivo"] -= 0.05

    elif request.enfoque == "Defensivo":
        base_weights["defensivo"] += 0.10
        base_weights["ofensivo"] -= 0.05

    if request.control == "Alta":
        base_weights["control"] += 0.05

    elif request.control == "Baja":
        base_weights["control"] -= 0.05


    total_weight = sum(base_weights.values())

    base_weights = {
        k: v / total_weight
        for k, v in base_weights.items()
    }

    distance = (
        base_weights["ofensivo"] * abs(profile["ofensivo"] - formation["indice_ofensivo"])
        + base_weights["defensivo"] * abs(profile["defensivo"] - formation["indice_defensivo"])
        + base_weights["control"] * abs(profile["control"] - formation["indice_control"])
    )

    similarity = max(0, 1 - distance)

    return round(max(0, similarity), 4)

# =====================================================
# DISTRIBUCIÓN POR ZONAS
# =====================================================

def calculate_zone_distribution(posiciones):

    defensa = mediocampo = ataque = 0
    jugadores_campo = 0

    for p in posiciones:

        rol = get_rol(p)

        if rol == "GK":
            continue

        jugadores_campo += 1

        if rol in DEFENSA_ROLES:
            defensa += 1
        elif rol in MEDIOCAMPO_ROLES:
            mediocampo += 1
        elif rol in ATAQUE_ROLES:
            ataque += 1

    if jugadores_campo <= 0:
        return {"defensa": 0, "mediocampo": 0, "ataque": 0}
    
    return {
        "defensa": defensa / jugadores_campo,
        "mediocampo": mediocampo / jugadores_campo,
        "ataque": ataque / jugadores_campo
    }


# =====================================================
# SCORE ESTRUCTURAL
# =====================================================

def calculate_structure_score(user_zones, posiciones):

    distribution = calculate_zone_distribution(posiciones)

    distance = (
        abs(user_zones["defensa"] - distribution["defensa"])
        + abs(user_zones["mediocampo"] - distribution["mediocampo"])
        + abs(user_zones["ataque"] - distribution["ataque"])
    )

    return round(max(0, 1 - (distance / 3)), 4)


# =====================================================
# EXPLICACIONES
# =====================================================

def generate_explanations(formation, profile, rank, user_zones=None, posiciones=None):

    reasons = []

    if rank == 0:
        reasons.append("Es la formación con mayor compatibilidad global.")

    offensive_gap = abs(profile["ofensivo"] - formation["indice_ofensivo"])
    if offensive_gap <= 0.15:
        reasons.append("Alta coincidencia ofensiva.")

    defensive_gap = abs(profile["defensivo"] - formation["indice_defensivo"])
    if defensive_gap <= 0.15:
        reasons.append("Alta solidez defensiva acorde al perfil.")

    control_gap = abs(profile["control"] - formation["indice_control"])
    if control_gap <= 0.15:
        reasons.append("Buen ajuste en control del juego.")

    if user_zones and posiciones:

        distribution = calculate_zone_distribution(posiciones)

        def zone_match(a, b):
            return abs(a - b) <= 0.10

        if zone_match(distribution["ataque"], user_zones["ataque"]):
            reasons.append("Buen ajuste en zona ofensiva.")

        if zone_match(distribution["mediocampo"], user_zones["mediocampo"]):
            reasons.append("Buen control del mediocampo.")

        if zone_match(distribution["defensa"], user_zones["defensa"]):
            reasons.append("Buen equilibrio defensivo.")

        off = get_f(formation, "indice_ofensivo", 0.5)
        deff = get_f(formation, "indice_defensivo", 0.5)

        balance = abs(off - deff)

        if balance <= 0.15:
            reasons.append("Equilibrio entre ataque y defensa.")

    seen = set()
    unique = []
    for r in reasons:
        if r not in seen:
         unique.append(r)
         seen.add(r)
    return unique


# =====================================================
# LIMITADOR DE EXPLICACIONES
# =====================================================

def limit_reasons(reasons, rank):
    return reasons[:3] if rank == 0 else reasons[:2]


# =====================================================
# RECOMENDADOR PRINCIPAL
# =====================================================

def recommend_formations(formations, request):

    profile = build_user_profile(request)

    # ==========================================
    # NORMALIZACIÓN DE ZONAS
    # ==========================================

    user_zones = None

    if request.usar_zonas and request.zonas:

        total = (
            request.zonas.defensa +
            request.zonas.mediocampo +
            request.zonas.ataque
        )

        if total > 0:
            user_zones = {
                "defensa": request.zonas.defensa / total,
                "mediocampo": request.zonas.mediocampo / total,
                "ataque": request.zonas.ataque / total
            }
        else:
            user_zones = {
                "defensa": 1 / 3,
                "mediocampo": 1 / 3,
                "ataque": 1 / 3
            }

    # ==========================================
    # CACHE
    # ==========================================

    cache_formations(formations)

    recommendations = []

    # ==========================================
    # EVALUAR FORMACIONES
    # ==========================================

    for formation in formations:

        formation = get_cached_formation(formation)

        score_a = calculate_tactical_score(
            profile,
            formation,
            request
        )

        if user_zones:

            score_b = calculate_structure_score(
                user_zones,
                formation["posiciones"]
            )

            final_score = (
                0.7 * score_a +
                0.3 * score_b
            )

        else:

            score_b = None
            final_score = score_a

        recommendations.append({
            "id_formacion": formation["id_formacion"],
            "formation": formation,
            "score": round(final_score, 4),
            "score_tactico": score_a,
            "score_estructural": score_b,
            "compatibility": round(final_score * 100, 1)
        })

    # ==========================================
    # ORDENAR Y LIMITAR
    # ==========================================

    recommendations.sort(
        key=lambda x: x["score"],
        reverse=True
    )

    recommendations = recommendations[:request.cantidad]

    # ==========================================
    # EXPLICACIONES
    # ==========================================

    for rank, rec in enumerate(recommendations):

        reasons = generate_explanations(
            formation=rec["formation"],
            profile=profile,
            rank=rank,
            user_zones=user_zones,
            posiciones=rec["formation"]["posiciones"]
        )

        rec["reasons"] = limit_reasons(
            reasons,
            rank
        )

    return recommendations
# =====================================================
# SHAPE DE FORMACIÓN
# =====================================================

def get_formation_shape(posiciones):

    defensa = medio = ataque = 0

    for p in posiciones:
        rol = get_rol(p)

        if rol in DEFENSA_ROLES:
            defensa += 1
        elif rol in MEDIOCAMPO_ROLES:
            medio += 1
        elif rol in ATAQUE_ROLES:
            ataque += 1

    return f"{defensa}-{medio}-{ataque}"