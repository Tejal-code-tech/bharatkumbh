"""Downloads the two OpenCV face models (YuNet detector + SFace recogniser) into ./models
Run:  python download_models.py
(Also runs automatically the first time app.py starts.)"""
import os
import sys
import urllib.request

BASE = os.path.dirname(os.path.abspath(__file__))
MODELS = os.path.join(BASE, 'models')
FILES = {
    'face_detection_yunet_2023mar.onnx': ('https://github.com/opencv/opencv_zoo/raw/main/models/face_detection_yunet/face_detection_yunet_2023mar.onnx', 100_000),
    'face_recognition_sface_2021dec.onnx': ('https://github.com/opencv/opencv_zoo/raw/main/models/face_recognition_sface/face_recognition_sface_2021dec.onnx', 10_000_000),
}


def ensure_models():
    os.makedirs(MODELS, exist_ok=True)
    for name, (url, min_bytes) in FILES.items():
        path = os.path.join(MODELS, name)
        if os.path.exists(path) and os.path.getsize(path) >= min_bytes:
            continue
        print(f'Downloading {name} ...', flush=True)
        try:
            urllib.request.urlretrieve(url, path)
        except Exception as e:  # noqa
            print(f'  FAILED: {e}\n  Download it manually from:\n  {url}\n  and save it as {path}', file=sys.stderr)
            raise
        if os.path.getsize(path) < min_bytes:
            os.remove(path)
            raise RuntimeError(f'{name} downloaded incorrectly (too small). Download it manually from {url}')
        print(f'  saved {path}', flush=True)


if __name__ == '__main__':
    ensure_models()
    print('Models ready.')