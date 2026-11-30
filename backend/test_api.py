import requests

# Login to get token (using form data)
login_response = requests.post('http://127.0.0.1:8000/auth/login', data={
    'username': 'admin',
    'password': 'admin123'
})
print('Login response:', login_response.status_code)
print('Login data:', login_response.json())

if login_response.status_code == 200:
    token = login_response.json()['access_token']
    print('Token:', token)
    
    # Get sampling records
    headers = {'Authorization': f'Bearer {token}'}
    records_response = requests.get('http://127.0.0.1:8000/sampling/', headers=headers)
    print('Records response:', records_response.status_code)
    print('Records data:', records_response.json())
