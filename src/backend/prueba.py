from ultralytics import YOLO
from pathlib import Path
import os

BASE_DIR = Path(__file__).resolve().parent

model_path = BASE_DIR / "models" / "v4.pt"
video_path = BASE_DIR / "uploads" / "f806e659-64a3-42d0-91a0-ddc0f60e1957_fifa-momento-gol.mp4"

print(model_path)
print(video_path)
print(video_path.exists())

model = YOLO(str(model_path))
print("Clases del modelo:")
print(model.names)
results = model.predict(
    source=str(video_path),
    stream=True
)

for i, r in enumerate(results):
    print("Frame", i)