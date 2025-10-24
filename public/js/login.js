        const form = document.getElementById('loginForm');
        form.addEventListener('submit', async (event) => {
            event.preventDefault();

            const username = document.getElementById('username').value;
            const password = document.getElementById('password').value;

            const response = await fetch('http://127.0.0.1:3000/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ username, password })
            });

            const result = await response.json();

            if (response.ok) {
                alert(result.message);
                const token = result.token;
                localStorage.setItem('token', token);
                window.location.href = 'dashboard.html';
            } else {
                alert('Error: ' + (result.error || 'Error al iniciar sesión'));
            }
        });