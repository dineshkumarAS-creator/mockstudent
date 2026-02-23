import requests

login_url = "http://localhost:5001/api/v1/auth/login"
payload = {
    "email": "test@example.com",
    "password": "password123"
}

try:
    response = requests.post(login_url, json=payload)
    print(f"Status: {response.status_code}")
    print(response.json())
except Exception as e:
    print(f"Error: {e}")
