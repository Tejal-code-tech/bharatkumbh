
"""BharatKumbh Face Service
OpenCV YuNet face detection + SFace face embeddings.

GET  /       -> Service status
GET  /health -> Model readiness
POST /embed  -> Face detection and embeddings

The Node.js backend stores and compares embeddings using cosine similarity.
"""

import base64
import os
import threading

import cv2
import numpy as np
from flask import Flask, jsonify, request

from download_models import MODELS, ensure_models


# ---------------- CONFIGURATION ----------------

YUNET = os.path.join(
    MODELS, "face_detection_yunet_2023mar.onnx"
)

SFACE = os.path.join(
    MODELS, "face_recognition_sface_2021dec.onnx"
)

SCORE_MIN = float(os.getenv("FACE_DETECT_SCORE", "0.6"))
MAX_SIDE = int(os.getenv("FACE_MAX_SIDE", "1600"))
MIN_SIDE = int(os.getenv("FACE_MIN_SIDE", "640"))
MAX_FACES = int(os.getenv("FACE_MAX_FACES", "80"))


# ---------------- FACE ENGINE ----------------

class Engine:

    def __init__(self, detector=None, recognizer=None):
        self.detector = detector
        self.recognizer = recognizer

        self.lock = threading.Lock()
        self.load_lock = threading.Lock()

    def load(self):
        """Download and initialize models once."""

        if self.ready:
            return self

        with self.load_lock:
            if self.ready:
                return self

            ensure_models()

            detector = cv2.FaceDetectorYN.create(
                YUNET,
                "",
                (320, 320),
                SCORE_MIN,
                0.3,
                5000
            )

            recognizer = cv2.FaceRecognizerSF.create(
                SFACE,
                ""
            )

            self.detector = detector
            self.recognizer = recognizer

        return self

    @property
    def ready(self):
        return (
            self.detector is not None
            and self.recognizer is not None
        )

    def embed(self, img):

        if not self.ready:
            raise RuntimeError("Face models are not loaded")

        h0, w0 = img.shape[:2]

        side = max(h0, w0)
        scale = 1.0

        if side > MAX_SIDE:
            scale = MAX_SIDE / side

        elif side < MIN_SIDE:
            scale = min(2.0, MIN_SIDE / side)

        if scale != 1.0:
            work = cv2.resize(
                img,
                None,
                fx=scale,
                fy=scale,
                interpolation=(
                    cv2.INTER_AREA
                    if scale < 1
                    else cv2.INTER_CUBIC
                )
            )
        else:
            work = img

        h, w = work.shape[:2]
        output = []

        with self.lock:

            self.detector.setInputSize((w, h))

            _, faces = self.detector.detect(work)

            if faces is None:
                return [], (w0, h0)

            faces = sorted(
                faces,
                key=lambda f: -float(f[-1])
            )[:MAX_FACES]

            for face in faces:

                aligned = self.recognizer.alignCrop(
                    work,
                    face
                )

                feature = np.asarray(
                    self.recognizer.feature(aligned),
                    dtype=np.float32
                ).reshape(-1)

                norm = float(np.linalg.norm(feature)) or 1.0

                x, y, bw, bh = [
                    float(v) / scale
                    for v in face[:4]
                ]

                output.append({
                    "box": [
                        int(max(0, x)),
                        int(max(0, y)),
                        int(bw),
                        int(bh)
                    ],
                    "score": round(float(face[-1]), 4),
                    "embedding": [
                        round(float(v), 6)
                        for v in (feature / norm)
                    ]
                })

        return output, (w0, h0)


# ---------------- IMAGE DECODING ----------------

def decode_image(data):

    if not data or not isinstance(data, str):
        raise ValueError("No image supplied")

    if "," in data[:100]:
        data = data.split(",", 1)[1]

    try:
        raw = base64.b64decode(data, validate=True)
    except Exception:
        raise ValueError("Invalid Base64 image data")

    img = cv2.imdecode(
        np.frombuffer(raw, np.uint8),
        cv2.IMREAD_COLOR
    )

    if img is None:
        raise ValueError("Could not read the image")

    return img


# ---------------- FLASK APPLICATION ----------------

def create_app(engine=None):

    flask_app = Flask(__name__)

    flask_app.config["MAX_CONTENT_LENGTH"] = (
        40 * 1024 * 1024
    )

    eng = engine or Engine()

    @flask_app.get("/")
    def home():

        return jsonify(
            ok=True,
            service="BharatKumbh Face Service",
            endpoints={
                "health": "/health",
                "embed": "/embed"
            }
        )

    @flask_app.get("/health")
    def health():

        return jsonify(
            ok=True,
            modelsReady=eng.ready,
            detectorScoreMin=SCORE_MIN
        )

    @flask_app.post("/embed")
    def embed():

        try:

            body = request.get_json(silent=True) or {}

            img = decode_image(body.get("image"))

            # Load models on first request.
            eng.load()

            faces, size = eng.embed(img)

            return jsonify(
                faces=faces,
                imageSize=list(size)
            )

        except ValueError as error:

            return jsonify(
                error=str(error)
            ), 400

        except Exception as error:

            flask_app.logger.exception(
                "Face processing failed"
            )

            return jsonify(
                error=f"Face engine error: {error}"
            ), 500

    return flask_app


# Gunicorn entry point
app = create_app()


# Local development entry point
if __name__ == "__main__":

    port = int(os.getenv("PORT", os.getenv("FACE_PORT", "8001")))

    app.run(
        host="0.0.0.0",
        port=port,
        threaded=True
    )
