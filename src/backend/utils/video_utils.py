import cv2
import subprocess
import os

def read_video(video_path):
    cap = cv2.VideoCapture(video_path)

    fps = cap.get(cv2.CAP_PROP_FPS)

    frames = []

    while True:
        success, frame = cap.read()

        if not success:
            break

        frames.append(frame)

    cap.release()

    return frames, fps

def convert_to_h264(input_video, output_video):
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-i",
            input_video,
            "-c:v",
            "libx264",
            "-pix_fmt",
            "yuv420p",
            "-movflags",
            "+faststart",
            output_video,
        ],
        check=True,
    )

def save_video(output_video_frames, output_video_path, fps):
    if not output_video_frames:
        print("No hay frames para guardar")
        return

    # Vídeo temporal generado por OpenCV
    temp_video = output_video_path.replace(".mp4", "_temp.mp4")

    fourcc = cv2.VideoWriter_fourcc(*"mp4v")

    out = cv2.VideoWriter(
        temp_video,
        fourcc,
        fps,
        (
            output_video_frames[0].shape[1],
            output_video_frames[0].shape[0],
        ),
    )

    for frame in output_video_frames:
        out.write(frame)

    out.release()

    print("Convirtiendo vídeo a H.264...")

    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-i",
            temp_video,
            "-c:v",
            "libx264",
            "-pix_fmt",
            "yuv420p",
            "-movflags",
            "+faststart",
            output_video_path,
        ],
        check=True,
    )

    os.remove(temp_video)

    print("Vídeo convertido correctamente.")
    
def get_center_of_bbox(bbox):
    x1, y1, x2, y2 = bbox
    return int((x1 + x2) / 2), int((y1 + y2) / 2)


def get_bbox_width(bbox):
    return bbox[2] - bbox[0]

