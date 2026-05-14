import json
import torch
from PIL import Image
from torchvision import transforms

from src.model import PlantDiseaseModel


with open("model/classes.json") as f:
    classes = json.load(f)


model = PlantDiseaseModel(num_classes=len(classes))


model.load_state_dict(
    torch.load("model/plant_disease_model.pth", map_location="cpu")
)


model.eval()


transform = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
])


def predict_image(image_path):

    image = Image.open(image_path).convert("RGB")

    image = transform(image).unsqueeze(0)

    with torch.no_grad():

        outputs = model(image)

        probabilities = torch.softmax(outputs, dim=1)

        predicted_index = torch.argmax(probabilities, dim=1).item()

        confidence = probabilities[0][predicted_index].item()

    return {
        "prediction": classes[predicted_index],
        "confidence": round(confidence * 100, 2)
    }