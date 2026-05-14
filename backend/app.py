import os
from flask import Flask, request, jsonify
from predict import predict_image


app = Flask(__name__)

UPLOAD_FOLDER = "uploads"

os.makedirs(UPLOAD_FOLDER, exist_ok=True)


@app.route("/")
def home():
    return "Plant Disease Detection API Running"


@app.route("/predict", methods=["POST"])
def predict():

    if "image" not in request.files:
        return jsonify({"error": "No image uploaded"})

    image = request.files["image"]

    image_path = os.path.join(UPLOAD_FOLDER, image.filename)

    image.save(image_path)

    result = predict_image(image_path)

    treatment = get_treatment(result["prediction"])

    return jsonify({
        "prediction": result["prediction"],
        "confidence": result["confidence"],
        "treatment": treatment
    })


def get_treatment(disease_name):

    treatments = {
        "Healthy": "Plant is healthy.",
        "Early_Blight": "Use fungicide and remove infected leaves.",
        "Late_Blight": "Apply copper-based fungicide immediately."
    }

    return treatments.get(disease_name, "No treatment found")


if __name__ == "__main__":
    app.run(debug=True)