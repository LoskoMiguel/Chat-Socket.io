        const form = document.getElementById('registerForm');
        form.addEventListener('submit', async (event) => {
            event.preventDefault();

            const name = document.getElementById('name').value;
            const username = document.getElementById('username').value;
            const password = document.getElementById('password').value;

            const response = await fetch('http://127.0.0.1:3000/auth/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name, username, password })
            });

            const result = await response.json();

            if (response.ok) {
            alert(result.message);
            window.location.href = 'login.html';
            } else {
            alert('Error: ' + (result.error || 'Error al registrar'));
            }
        });