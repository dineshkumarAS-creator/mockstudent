import requests

login_url = "http://localhost:5001/api/v1/auth/login"
history_url = "http://localhost:5001/api/v1/predictions"

# 1. Login
payload = {"email": "test@example.com", "password": "password123"}
res = requests.post(login_url, json=payload).json()
token = res['data']['access_token']

# 2. History
headers = {"Authorization": f"Bearer {token}"}
response = requests.get(history_url, headers=headers)
print(f"Status: {response.status_code}")
try:
    print(response.json())
except:
    print(response.text)
