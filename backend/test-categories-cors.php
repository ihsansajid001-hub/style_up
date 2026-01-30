<?php
// Test CORS headers for categories endpoint
header('Content-Type: text/html; charset=UTF-8');
?>
<!DOCTYPE html>
<html>
<head>
    <title>Test Categories CORS</title>
</head>
<body>
    <h1>Testing Categories CORS</h1>
    <div id="result"></div>
    
    <script>
        const API_URL = 'http://localhost/styleup-api/api/admin/categories/get-all.php';
        const token = localStorage.getItem('styleup_admin_auth');
        let authToken = '';
        
        if (token) {
            try {
                const parsed = JSON.parse(token);
                authToken = parsed.token || '';
            } catch (e) {
                console.error('Failed to parse token:', e);
            }
        }
        
        console.log('Testing CORS with URL:', API_URL);
        console.log('Using token:', authToken ? 'Yes' : 'No');
        
        fetch(API_URL, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Content-Type': 'application/json'
            }
        })
        .then(response => {
            console.log('Response status:', response.status);
            console.log('Response headers:', response.headers);
            return response.json();
        })
        .then(data => {
            console.log('Success:', data);
            document.getElementById('result').innerHTML = '<pre>' + JSON.stringify(data, null, 2) + '</pre>';
        })
        .catch(error => {
            console.error('Error:', error);
            document.getElementById('result').innerHTML = '<p style="color: red;">Error: ' + error.message + '</p>';
        });
    </script>
</body>
</html>
