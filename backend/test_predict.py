import requests
import os

login_url = "http://localhost:5001/api/v1/auth/login"
predict_url = "http://localhost:5001/api/v1/predict"

# 1. Login
payload = {"email": "test@example.com", "password": "password123"}
res = requests.post(login_url, json=payload).json()
token = res['data']['access_token']

# 2. Predict
image_path = "../Gemini_Generated_Image_6pwnry6pwnry6pwn-removebg-preview.png"
if not os.path.exists(image_path):
    print(f"Image not found at {image_path}")
    # Try to find any png/jpg
    files = [f for f in os.listdir("..") if f.endswith(('.png', '.jpg'))]
    if files:
        image_path = os.path.join("..", files[0])
    else:
        print("No image found to test.")
        exit(1)

print(f"Testing with image: {image_path}")

headers = {"Authorization": f"Bearer {token}"}
with open(image_path, "rb") as f:
    files = {"image": (os.path.basename(image_path), f, "image/png")}
    response = requests.post(predict_url, headers=headers, files=files)
    print(f"Status: {response.status_code}")
    try:
        print(response.json())
    except:
        print(response.text)
