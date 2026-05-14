import os
from torchvision import datasets, transforms
from torch.utils.data import DataLoader


train_transform = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.RandomHorizontalFlip(),
    transforms.RandomRotation(10),
    transforms.ToTensor(),
])


val_transform = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
])


train_dataset = datasets.ImageFolder(
    root="data/train",
    transform=train_transform
)


val_dataset = datasets.ImageFolder(
    root="data/val",
    transform=val_transform
)


train_loader = DataLoader(
    train_dataset,
    batch_size=32,
    shuffle=True
)


val_loader = DataLoader(
    val_dataset,
    batch_size=32,
    shuffle=False
)


classes = train_dataset.classes