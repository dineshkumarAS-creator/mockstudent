import requests
import os

login_url = "http://localhost:5001/api/v1/auth/login"
history_url = "http://localhost:5001/api/v1/predictions"

# 1. Login
payload = {"email": "test@example.com", "password": "password123"}
res = requests.post(login_url, json=payload).json()
token = res['data']['access_token']

# 2. Get history to find a prediction ID
headers = {"Authorization": f"Bearer {token}"}
res = requests.get(history_url, headers=headers).json()
if not res['data']:
    print("No predictions found. Run test_predict.py first.")
    exit(1)

prediction_id = res['data'][0]['id']
print(f"Testing report for prediction: {prediction_id}")

# 3. Get Report
report_url = f"http://localhost:5001/api/v1/report/{prediction_id}"
response = requests.get(report_url, headers=headers)
print(f"Status: {response.status_code}")
if response.status_code == 200:
    print(f"Report downloaded. Size: {len(response.content)} bytes")
else:
    print(response.text)
