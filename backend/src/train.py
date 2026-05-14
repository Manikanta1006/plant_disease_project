import os
import json
import torch
import torch.nn as nn
import torch.optim as optim

from dataset import train_loader, val_loader, classes
from model import PlantDiseaseModel


device = torch.device("cuda" if torch.cuda.is_available() else "cpu")


model = PlantDiseaseModel(num_classes=len(classes))
model = model.to(device)


criterion = nn.CrossEntropyLoss()
optimizer = optim.Adam(model.parameters(), lr=0.001)


epochs = 5


for epoch in range(epochs):

    model.train()

    running_loss = 0.0

    for images, labels in train_loader:

        images = images.to(device)
        labels = labels.to(device)

        optimizer.zero_grad()

        outputs = model(images)

        loss = criterion(outputs, labels)

        loss.backward()

        optimizer.step()

        running_loss += loss.item()

    print(f"Epoch {epoch+1}/{epochs} Loss: {running_loss:.4f}")


os.makedirs("model", exist_ok=True)


torch.save(model.state_dict(), "model/plant_disease_model.pth")


with open("model/classes.json", "w") as f:
    json.dump(classes, f)


print("Training Completed")