import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()

from api.ml_service import MLService

test_image_path = os.path.join(os.path.dirname(__file__), "..", "Test Images", "IMG_20260416_162307.jpg")
if not os.path.exists(test_image_path):
    print(f"Test image not found at {test_image_path}")
else:
    with open(test_image_path, "rb") as f:
        img_bytes = f.read()

    res = MLService.predict(img_bytes)
    print("--- ML Prediction Test Output ---")
    print(f"Predicted Class: {res['predicted_class']}")
    print(f"Confidence: {res['confidence']*100:.2f}%")
    print(f"Probabilities: {res['probabilities']}")
    print(f"Processing Time: {res['processing_time_ms']} ms")
    print(f"Extracted Features Count: {len(res['features'])}")
