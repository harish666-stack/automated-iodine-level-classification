import os
import time
import pickle
import cv2
import numpy as np
from PIL import Image
from skimage.feature import graycomatrix, graycoprops
from django.conf import settings

IMG_SIZE = (224, 224)
CLASSES = ["Low", "Adequate", "Excess"]
FEATURE_NAMES = [
    "R_mean", "G_mean", "B_mean",
    "R_std", "G_std", "B_std",
    "H_mean", "S_mean", "V_mean",
    "Hist_R_mean", "Hist_G_mean", "Hist_B_mean",
    "Contrast", "Correlation", "Energy", "Homogeneity"
]

class MLService:
    _model = None

    @classmethod
    def get_model(cls):
        if cls._model is None:
            # Check backend directory first, then root directory
            model_paths = [
                os.path.join(settings.BASE_DIR, "model.pkl"),
                os.path.join(settings.BASE_DIR.parent, "model.pkl"),
                "model.pkl"
            ]
            loaded = False
            for path in model_paths:
                if os.path.exists(path):
                    with open(path, "rb") as f:
                        cls._model = pickle.load(f)
                    loaded = True
                    break
            if not loaded:
                raise FileNotFoundError("model.pkl could not be located in project directories.")
        return cls._model

    @staticmethod
    def preprocess_image(image_bgr: np.ndarray) -> np.ndarray:
        """
        Preserved preprocessing pipeline:
        1. Resize to (224, 224)
        2. 3x3 Median Blur
        3. LAB Conversion & CLAHE (clipLimit=1, tileGridSize=(8,8))
        4. LAB to BGR Conversion
        """
        img = cv2.resize(image_bgr, IMG_SIZE)
        img = cv2.medianBlur(img, 3)

        lab = cv2.cvtColor(img, cv2.COLOR_BGR2LAB)
        l, a, b = cv2.split(lab)

        clahe = cv2.createCLAHE(clipLimit=1, tileGridSize=(8, 8))
        l = clahe.apply(l)

        lab = cv2.merge((l, a, b))
        img = cv2.cvtColor(lab, cv2.COLOR_LAB2BGR)
        return img

    @staticmethod
    def extract_features(img_bgr: np.ndarray) -> np.ndarray:
        """
        Preserved feature extraction (16 features):
        - RGB Means & Stds
        - HSV Means
        - 32-bin Color Histogram Means (R, G, B)
        - GLCM Texture Properties (Contrast, Correlation, Energy, Homogeneity)
        """
        mean_rgb = np.mean(img_bgr, axis=(0, 1))
        std_rgb = np.std(img_bgr, axis=(0, 1))

        hsv = cv2.cvtColor(img_bgr, cv2.COLOR_BGR2HSV)
        mean_hsv = np.mean(hsv, axis=(0, 1))

        hist_r = cv2.calcHist([img_bgr], [2], None, [32], [0, 256]).flatten()
        hist_g = cv2.calcHist([img_bgr], [1], None, [32], [0, 256]).flatten()
        hist_b = cv2.calcHist([img_bgr], [0], None, [32], [0, 256]).flatten()

        hist_r /= (np.sum(hist_r) + 1e-7)
        hist_g /= (np.sum(hist_g) + 1e-7)
        hist_b /= (np.sum(hist_b) + 1e-7)

        hist_features = [np.mean(hist_r), np.mean(hist_g), np.mean(hist_b)]

        gray = cv2.cvtColor(img_bgr, cv2.COLOR_BGR2GRAY)
        glcm = graycomatrix(gray, [1], [0], 256, symmetric=True, normed=True)

        texture = [
            float(graycoprops(glcm, 'contrast')[0, 0]),
            float(graycoprops(glcm, 'correlation')[0, 0]),
            float(graycoprops(glcm, 'energy')[0, 0]),
            float(graycoprops(glcm, 'homogeneity')[0, 0])
        ]

        return np.concatenate([mean_rgb, std_rgb, mean_hsv, hist_features, texture])

    @classmethod
    def predict(cls, image_bytes: bytes):
        """
        Executes end-to-end ML prediction on raw image bytes.
        Returns:
            dict containing:
            - predicted_class: str ("Low", "Adequate", "Excess")
            - predicted_index: int (0, 1, 2)
            - confidence: float
            - probabilities: dict {"Low": p0, "Adequate": p1, "Excess": p2}
            - features: dict mapping feature name -> float
            - processed_bgr: np.ndarray (the preprocessed BGR image)
            - processing_time_ms: float
        """
        start_time = time.time()

        nparr = np.frombuffer(image_bytes, np.uint8)
        img_bgr = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        if img_bgr is None:
            raise ValueError("Failed to decode image from provided file bytes.")

        # 1. Preprocess
        processed_bgr = cls.preprocess_image(img_bgr)

        # 2. Extract Features
        feat_vector = cls.extract_features(processed_bgr)

        # 3. Model Inference
        model = cls.get_model()
        pred_idx = int(model.predict([feat_vector])[0])
        
        # Extract class probabilities if supported, fallback to 1.0 for predicted class
        if hasattr(model, "predict_proba"):
            probs_arr = model.predict_proba([feat_vector])[0]
            confidence = float(np.max(probs_arr))
            probabilities = {CLASSES[i]: float(probs_arr[i]) for i in range(len(CLASSES))}
        else:
            confidence = 1.0
            probabilities = {cls_name: (1.0 if i == pred_idx else 0.0) for i, cls_name in enumerate(CLASSES)}

        processing_time_ms = round((time.time() - start_time) * 1000, 2)

        features_dict = {FEATURE_NAMES[i]: float(feat_vector[i]) for i in range(len(FEATURE_NAMES))}

        return {
            "predicted_class": CLASSES[pred_idx],
            "predicted_index": pred_idx,
            "confidence": confidence,
            "probabilities": probabilities,
            "features": features_dict,
            "processed_bgr": processed_bgr,
            "processing_time_ms": processing_time_ms
        }
