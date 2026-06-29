import cv2


def read_video(video_path):
    # Crea un objeto  para leer el archivo de video
    cap = cv2.VideoCapture(video_path)
    frames = []
    success = True

    if not cap.isOpened():
        print("Error al abrir el video")
        return []

    while success:
        success, frame = cap.read()  # Lee un frame del video
        if success:
            # Se añade el frame a la lista
            frames.append(frame)
    cap.release()  # Libera el recurso del video
    return frames


def save_video(output_video_frames, output_video_path):
    if not output_video_frames:
        print("No hay frames para guardar")
        return
    # Define el códec de video
    fourcc = cv2.VideoWriter_fourcc(*"XVID")

    # Crea el objeto VideoWriter para guardar el video
    # - output_video_path: ruta donde se guardará el archivo
    # - fourcc: códec elegido
    # - 24: frames por segundo (fps)
    # - (ancho, alto): tamaño del video, tomado del primer frame
    out = cv2.VideoWriter(
        output_video_path,
        fourcc,
        24,
        (output_video_frames[0].shape[1], output_video_frames[0].shape[0]),
    )
    for frame in output_video_frames:
        # Escribe cada frame en el video
        out.write(frame)
    # Libera el recurso y guarda correctamente el archivo
    out.release()


def get_center_of_bbox(bbox):
    x1, y1, x2, y2 = bbox
    return int((x1 + x2) / 2), int((y1 + y2) / 2)


def get_bbox_width(bbox):
    return bbox[2] - bbox[0]

def read_video_stream(video_path, skip=1):
    cap = cv2.VideoCapture(video_path)

    frames = []
    i = 0

    while True:
        ret, frame = cap.read()
        if not ret:
            break

        if i % skip == 0:
            frames.append(frame)

        i += 1

    cap.release()
    return frames