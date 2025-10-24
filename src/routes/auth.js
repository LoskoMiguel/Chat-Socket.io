const express = require('express');
const router = express.Router();
const pool = require('../../db/db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

router.post('/register', async (req, res) => {
    const { name, password, username } = req.body;

    if (!username || !name || !password) {
        return res.status(400).json({ error: 'Todos los campos son obligatorios' });
    }

    const existingUser = await pool.query('SELECT * FROM users WHERE username = $1', [username]);
    if (existingUser.rows.length > 0) {
        return res.status(400).json({ error: 'El usuario ya existe' });
    }

    try {
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        const result = await pool.query(
            'INSERT INTO users (username, name, password, socket_id) VALUES ($1, $2, $3, $4) RETURNING *',
            [username, name, hashedPassword, null]
        );
        res.status(201).json({ user: result.rows[0], message: 'Usuario registrado exitosamente' });
        req.io.emit('newUser', { username, name });
    } catch (error) {
        console.error('Error registering user:', error);
        res.status(500).json({ error: 'Error registering user' });
    }

});

router.post('/login', async (req, res) => {
    const { username, password } = req.body;
    try {
        const result = await pool.query('SELECT * FROM users WHERE username = $1', [username]);
        const user = result.rows[0]

        if (result.rows.length === 0) {
            return res.status(401).json({ error: 'Usuario no encontrado' });
        }

        const password_match = await bcrypt.compare(password, user.password);

        if (!password_match) {
            return res.status(401).json({ error: 'Usuario no encontrado' });
        }

        const name = user.name;

        const tokenPayload = {
            name,
            id: user.id
        };

        await pool.query("UPDATE users SET in_room = $1 WHERE id = $2", ["FALSE", user.id])

        const token = jwt.sign(tokenPayload, process.env.JWT_SECRET);

        res.json({ message: 'Bienvenido', token });
        req.io.emit('loginUser', { username, name });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


function authenticateToken(req, res, next) {
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
        return res.status(403).json({ message: "Token requerido" });
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({ message: "Token inválido" });
        }
        req.user = user;
        next();
    });
}

module.exports = router;
module.exports.authenticateToken = authenticateToken;