\# 🧂 Automated Iodine Level Classification using Machine Learning



An intelligent image-based iodine level classification system developed using \*\*Image Processing\*\*, \*\*Machine Learning\*\*, and \*\*Streamlit\*\*. The application analyzes images of salt samples and predicts iodine concentration as \*\*Low\*\*, \*\*Adequate\*\*, or \*\*Excess\*\*.



\---



\## 📌 Overview



Iodine deficiency is a major public health concern and can lead to disorders such as goiter and developmental delays. Traditional iodine testing methods rely on manual interpretation or laboratory chemical analysis, which are time-consuming and prone to human error.



This project automates iodine level detection using colorimetric image analysis and an \*\*XGBoost classifier\*\*, providing fast, consistent, and reliable predictions.



\---



\## ✨ Features



\- Upload salt sample images

\- Automatic image preprocessing

\- Color and texture feature extraction

\- XGBoost-based classification

\- Predicts:

&#x20; - Low

&#x20; - Adequate

&#x20; - Excess

\- Streamlit web interface

\- Real-time prediction



\---



\## 🛠️ Technologies Used



\- Python

\- Streamlit

\- OpenCV

\- NumPy

\- Pandas

\- Scikit-learn

\- XGBoost

\- Scikit-image

\- Pillow

\- Matplotlib



\---



\## ⚙️ Image Processing Pipeline



1\. Image Upload

2\. Image Resizing

3\. Median Filtering

4\. CLAHE Contrast Enhancement

5\. Feature Extraction

6\. XGBoost Prediction

7\. Display Result



\---



\## 📊 Feature Extraction



The model extracts several image features including:



\- RGB Mean

\- RGB Standard Deviation

\- HSV Components

\- Color Histogram Features

\- GLCM Texture Features



These features are used to train the XGBoost classifier.



\---



\## 🤖 Machine Learning Model



\*\*Algorithm:\*\* XGBoost Classifier



Classification Classes:



\- Low

\- Adequate

\- Excess



The trained model is stored as:



```

model.pkl

```



\---



\## 📈 Model Performance



The proposed system achieved:



| Metric | Value |

|---------|-------|

| Accuracy | \*\*94.67%\*\* |



The model was evaluated using:



\- Accuracy

\- Precision

\- Recall

\- F1-Score

\- Confusion Matrix



\---



\## 📂 Project Structure



```

Automated-Iodine-Level-Classification/

│

├── app.py

├── Dataset.py

├── model.pkl

├── README.md

├── requirements.txt

├── .gitignore

│

├── Dataset/            (Not included)

├── Test Images/        (Not included)

└── output/             (Ignored)

```



\---



\## 🚀 Installation



Clone the repository



```bash

git clone https://github.com/harish666-stack/automated-iodine-level-classification.git

```



Install dependencies



```bash

pip install -r requirements.txt

```



Run the application



```bash

streamlit run app.py

```



\---



\## 🖥️ How to Use



1\. Launch the Streamlit application.

2\. Upload a salt sample image.

3\. The application preprocesses the image.

4\. Features are extracted automatically.

5\. The trained model predicts the iodine level.

6\. The predicted class is displayed with the processed image.



\---



\## 📷 Screenshots



Add screenshots here.



```

assets/home.png



assets/result.png

```



\---



\## 📌 Future Enhancements



\- Deep Learning (CNN)

\- Mobile Application

\- Cloud Deployment

\- Real-time Camera Prediction

\- Larger Dataset

\- Industrial Integration



\---



\## 📄 Dataset



The image dataset is \*\*not included\*\* in this repository due to GitHub size limitations.



\---



\## 👨‍💻 Author



\*\*Harish\*\*



MCA Project



Dr. M.G.R. Educational and Research Institute



\---



\## ⭐ If you found this project useful



Please consider giving this repository a ⭐ on GitHub.

