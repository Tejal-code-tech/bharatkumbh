"""BharatKumbh face service - OpenCV YuNet (face detection) + SFace (face embeddings).
POST /embed  {"image": "<base64 or data-URI>"}  ->  {"faces":[{"box":[x,y,w,h],"score":0.9,"embedding":[128 floats]}], "imageSize":[w,h]}
GET  /health
The Node backend stores/compares the embeddings (cosine similarity)."""
import base64
import os
import threading

import cv2
import numpy as np
from flask import Flask, jsonify, request

from download_models import MODELS, ensure_models

YUNET = os.path.join(MODELS, 'face_detection_yunet_2023mar.onnx')
SFACE = os.path.join(MODELS, 'face_recognition_sface_2021dec.onnx')
SCORE_MIN = float(os.getenv('FACE_DETECT_SCORE', '0.6'))   # minimum detector confidence
MAX_SIDE = int(os.getenv('FACE_MAX_SIDE', '1600'))          # larger images are shrunk for speed
MIN_SIDE = int(os.getenv('FACE_MIN_SIDE', '640'))           # smaller images are enlarged to find small faces
MAX_FACES = int(os.getenv('FACE_MAX_FACES', '80'))


class Engine:
    """Wraps the OpenCV models. detector / recognizer can be injected (used by tests)."""

    def __init__(self, detector=None, recognizer=None):
        self.detector, self.recognizer = detector, recognizer
        self.lock = threading.Lock()       # OpenCV DNN objects are not thread-safe
        self.load_lock = threading.Lock()  # only one thread may download / load the models

    def load(self):
        with self.load_lock:
            if self.detector is None or self.recognizer is None:
                ensure_models()
                self.detector = cv2.FaceDetectorYN.create(YUNET, '', (320, 320), SCORE_MIN, 0.3, 5000)
                self.recognizer = cv2.FaceRecognizerSF.create(SFACE, '')
        return self

    @property
    def ready(self):
        return self.detector is not None and self.recognizer is not None

    def embed(self, img):
        h0, w0 = img.shape[:2]
        side = max(h0, w0)
        scale = 1.0
        if side > MAX_SIDE:
            scale = MAX_SIDE / side
        elif side < MIN_SIDE:
            scale = min(2.0, MIN_SIDE / side)
        work = img if scale == 1.0 else cv2.resize(img, None, fx=scale, fy=scale, interpolation=cv2.INTER_AREA if scale < 1 else cv2.INTER_CUBIC)
        h, w = work.shape[:2]
        out = []
        with self.lock:
            self.detector.setInputSize((w, h))
            _, faces = self.detector.detect(work)
            if faces is None:
                return [], (w0, h0)
            faces = sorted(faces, key=lambda f: -float(f[-1]))[:MAX_FACES]
            for f in faces:
                aligned = self.recognizer.alignCrop(work, f)
                feat = np.asarray(self.recognizer.feature(aligned), dtype=np.float32).reshape(-1)
                norm = float(np.linalg.norm(feat)) or 1.0
                x, y, bw, bh = [float(v) / scale for v in f[:4]]
                out.append({
                    'box': [int(max(0, x)), int(max(0, y)), int(bw), int(bh)],
                    'score': round(float(f[-1]), 4),
                    'embedding': [round(float(v), 6) for v in (feat / norm)],
                })
        return out, (w0, h0)


def decode_image(data):
    if not data or not isinstance(data, str):
        raise ValueError('No image supplied')
    if ',' in data[:100]:
        data = data.split(',', 1)[1]
    try:
        raw = base64.b64decode(data, validate=False)
    except Exception:
        raise ValueError('Could not read the image')
    img = cv2.imdecode(np.frombuffer(raw, np.uint8), cv2.IMREAD_COLOR)
    if img is None:
        raise ValueError('Could not read the image')
    return img


def create_app(engine=None):
    app = Flask(__name__)
    app.config['MAX_CONTENT_LENGTH'] = 40 * 1024 * 1024
    eng = engine or Engine()

    @app.get('/health')
    def health():
        return jsonify(ok=True, modelsReady=eng.ready, detectorScoreMin=SCORE_MIN)

    @app.post('/embed')
    def embed():
        try:
            img = decode_image((request.get_json(silent=True) or {}).get('image'))
        except Exception as e:  # noqa
            return jsonify(error=str(e)), 400
        try:
            eng.load()
            faces, size = eng.embed(img)
        except Exception as e:  # noqa
            return jsonify(error=f'Face engine error: {e}'), 500
        return jsonify(faces=faces, imageSize=list(size))

    return app


# Module-level objects so that "gunicorn app:app" (Render, etc.) works as well as "py app.py"
engine = Engine()
app = create_app(engine)


def _warm_up():
    try:
        engine.load()
        print('Models loaded.', flush=True)
    except Exception as e:  # noqa
        print('WARNING: models not loaded yet:', e, flush=True)


threading.Thread(target=_warm_up, daemon=True).start()

if __name__ == '__main__':
    port = int(os.getenv('FACE_PORT', os.getenv('PORT', '8001')))
    app.run(host='0.0.0.0', port=port, threaded=True)