import streamlit as st
import os
import cv2
import numpy as np
import pandas as pd
from PIL import Image
import matplotlib.pyplot as plt
import seaborn as sns
from sklearn.metrics import accuracy_score, confusion_matrix, classification_report
from xgboost import XGBClassifier
import pickle
from skimage.feature import graycomatrix, graycoprops
import base64

# ------------------------------------------
# Background Image
# ------------------------------------------

def get_base64(bin_file):
    with open(bin_file, 'rb') as f:
        data = f.read()
    return base64.b64encode(data).decode()

def set_background(png_file):

    bin_str = get_base64(png_file)

    page_bg_img = f"""
    <style>
    .stApp {{
        background-image: url("data:image/png;base64,{bin_str}");
        background-size: cover;
        background-position: center;
    }}
    </style>
    """

    st.markdown(page_bg_img, unsafe_allow_html=True)

# Set background image
set_background("1.jpg")

# ================= CONFIG =================
DATASET_PATH = "output"
MODEL_PATH = "model.pkl"
IMG_SIZE = (224, 224)
CLASSES = ["Low", "Adequate", "Excess"]

st.set_page_config(page_title="Iodine Level Detection", layout="wide")

# ================= STYLE =================
st.markdown("""
<style>

/* Main background */
.main {
    background-color: #f5f7fa;
}

/* Sidebar background (LIGHT BLUE) */
section[data-testid="stSidebar"] {
    background-color: #d6ecff;   /* light blue */
}

/* Sidebar text color */
section[data-testid="stSidebar"] * {
    color: #003366;   /* dark blue text */
}

/* Radio button highlight */
.stRadio > div {
    background-color: #cce7ff;
    padding: 10px;
    border-radius: 10px;
}

/* Buttons */
.stButton>button {
    background-color: #3498db;
    color: white;
    border-radius: 10px;
}

/* Title */
h1 {
    text-align: center;
    color: #2c3e50;
}

</style>
""", unsafe_allow_html=True)

st.title("🧂 Iodine Level Classification System")

# ================= PREPROCESSING =================
def preprocess_image(image):
    img = cv2.resize(image, IMG_SIZE)

    # Median filter
    img = cv2.medianBlur(img, 3)

    # Illumination correction
    lab = cv2.cvtColor(img, cv2.COLOR_BGR2LAB)
    l, a, b = cv2.split(lab)

    clahe = cv2.createCLAHE(clipLimit=1, tileGridSize=(8,8))
    l = clahe.apply(l)

    lab = cv2.merge((l,a,b))
    img = cv2.cvtColor(lab, cv2.COLOR_LAB2BGR)

    return img

# ================= FEATURE EXTRACTION =================
FEATURE_NAMES = [
    "R_mean","G_mean","B_mean",
    "R_std","G_std","B_std",
    "H_mean","S_mean","V_mean",
    "Hist_R_mean","Hist_G_mean","Hist_B_mean",
    "Contrast","Correlation","Energy","Homogeneity"
]

def extract_features(img):

    mean_rgb = np.mean(img, axis=(0,1))
    std_rgb = np.std(img, axis=(0,1))

    hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
    mean_hsv = np.mean(hsv, axis=(0,1))

    hist_r = cv2.calcHist([img],[2],None,[32],[0,256]).flatten()
    hist_g = cv2.calcHist([img],[1],None,[32],[0,256]).flatten()
    hist_b = cv2.calcHist([img],[0],None,[32],[0,256]).flatten()

    hist_r /= np.sum(hist_r)
    hist_g /= np.sum(hist_g)
    hist_b /= np.sum(hist_b)

    hist_features = [np.mean(hist_r), np.mean(hist_g), np.mean(hist_b)]

    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    glcm = graycomatrix(gray,[1],[0],256, symmetric=True, normed=True)

    texture = [
        graycoprops(glcm,'contrast')[0,0],
        graycoprops(glcm,'correlation')[0,0],
        graycoprops(glcm,'energy')[0,0],
        graycoprops(glcm,'homogeneity')[0,0]
    ]

    return np.concatenate([mean_rgb,std_rgb,mean_hsv,hist_features,texture])

# ================= LOAD DATA =================
def load_dataset(split):
    data = []
    X, y = [], []

    for label, cls in enumerate(CLASSES):
        path = os.path.join(DATASET_PATH, split, cls)

        for img_name in os.listdir(path):
            img_path = os.path.join(path, img_name)
            img = cv2.imread(img_path)

            if img is None:
                continue

            # ✅ PREPROCESS FIRST
            processed = preprocess_image(img)

            # ✅ THEN EXTRACT FEATURES
            feat = extract_features(processed)

            X.append(feat)
            y.append(label)

            data.append({
                "Image": img_name,
                "Class": cls,
                **{FEATURE_NAMES[i]: feat[i] for i in range(len(feat))}
            })

    return np.array(X), np.array(y), pd.DataFrame(data)

# ================= SIDEBAR =================
menu = st.sidebar.radio("Navigation",
    ["Training","Evaluation","Prediction"])

# ================= TRAINING =================
if menu == "Training":
    st.title("🏋️ Model Training")

    if st.button("Train Model"):

        X_train, y_train, df_train = load_dataset("Train")

        # Sample images
        st.subheader("Training Set Sample Images (Before vs After Preprocessing)")
        cols = st.columns(3)

        for i, cls in enumerate(CLASSES):
            path = os.path.join(DATASET_PATH,"Train",cls)
            img_name = os.listdir(path)[0]
            img = cv2.imread(os.path.join(path,img_name))

            processed = preprocess_image(img)

            cols[i].image(cv2.cvtColor(img, cv2.COLOR_BGR2RGB), caption=f"{cls} - Original")
            cols[i].image(cv2.cvtColor(processed, cv2.COLOR_BGR2RGB), caption=f"{cls} - Processed")

        # Feature table
        st.subheader("Extracted Features Table")
        st.dataframe(df_train)

        # Train model
        model = XGBClassifier(n_estimators=100, max_depth=5)
        model.fit(X_train, y_train)

        pickle.dump(model, open(MODEL_PATH,"wb"))
        st.success("✅ Model Trained Successfully!")

# ================= EVALUATION =================
elif menu == "Evaluation":
    st.title("📊 Model Evaluation")

    if st.button("Run Evaluation"):
        model = pickle.load(open(MODEL_PATH,"rb"))

        X_test, y_test, df_test = load_dataset("Test")
        y_pred = model.predict(X_test)

        result_df = pd.DataFrame({
            "Image": df_test["Image"],
            "Actual": [CLASSES[i] for i in y_test],
            "Predicted": [CLASSES[i] for i in y_pred]
        })

        st.subheader("Classification Results for Testing Set")
        st.dataframe(result_df)

        acc = accuracy_score(y_test,y_pred)
        st.metric("Accuracy", f"{acc*100:.2f}%")

        st.subheader("Confusion Matrix")
        cm = confusion_matrix(y_test,y_pred)

        fig, ax = plt.subplots()
        sns.heatmap(cm, annot=True, fmt="d",
                    xticklabels=CLASSES, yticklabels=CLASSES)
        st.pyplot(fig)

        st.subheader("Detailed Classification Report")
        report = classification_report(y_test,y_pred,output_dict=True)
        st.dataframe(pd.DataFrame(report).transpose())

# ================= PREDICTION =================
elif menu == "Prediction":
    st.title("🔍 Image Prediction")

    model = pickle.load(open(MODEL_PATH,"rb"))

    file = st.file_uploader("Upload Image", type=["jpg","png"])

    if file:
        image = Image.open(file)
        img = np.array(image)
        img = cv2.cvtColor(img, cv2.COLOR_RGB2BGR)

        processed = preprocess_image(img)

        st.subheader("Preprocessing")
        col1, col2 = st.columns(2)
        col1.image(image, caption="Original")
        col2.image(cv2.cvtColor(processed, cv2.COLOR_BGR2RGB), caption="preprocessed")

        feat = extract_features(processed)

        st.subheader("Color & Texture Features")
        df_feat = pd.DataFrame([feat], columns=FEATURE_NAMES)
        st.dataframe(df_feat)
        
        pred = model.predict([feat])[0]
        prob = np.max(model.predict_proba([feat]))

        st.subheader("Classification")
        st.markdown(f"""
        <div style="background-color:#27ae60;padding:20px;border-radius:10px;text-align:center;">
            <h1 style="color:white;">{CLASSES[pred]}</h1>
            <h3 style="color:white;">Confidence: {prob*100:.2f}%</h3>
        </div>
        """, unsafe_allow_html=True)
