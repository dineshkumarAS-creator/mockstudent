import requests
import os

login_url = "http://localhost:5001/api/v1/auth/login"
predict_url = "http://localhost:5001/api/v1/predict"

# 1. Login
payload = {"email": "test@example.com", "password": "password123"}
res = requests.post(login_url, json=payload).json()
token = res['data']['access_token']

# 2. Predict with 'file' field name (Frontend style)
image_path = "../Gemini_Generated_Image_6pwnry6pwnry6pwn-removebg-preview.png"
headers = {"Authorization": f"Bearer {token}"}
with open(image_path, "rb") as f:
    files = {"file": (os.path.basename(image_path), f, "image/png")}
    response = requests.post(predict_url, headers=headers, files=files)
    print(f"Status: {response.status_code}")
    print(response.json())
