const express = require('express');
const router = express.Router();
const pool = require('../../db/db');
const { authenticateToken: verificarToken } = require('./auth');

router.post('/create_room', verificarToken, async (req, res) => {
    const { room_name, quantity_users } = req.body;

    const id_usuario = req.user.id;

    if (!room_name || !quantity_users) {
        return res.status(400).json({ error: "Todos los datos son obligatorios"});
    }

    if (quantity_users <= 0) {
        return res.status(400).json({ error: "La cantida de usuarios no puede ser 0 o menor"});
    }

    if (quantity_users > 5) {
        return res.status(400).json({ error: "La cantidad maximas de usuarios es 5"})
    }

    try {
        await pool.query('BEGIN');

        const existingRoom = await pool.query('SELECT * FROM rooms WHERE name = $1', [room_name]);
        if (existingRoom.rows.length > 0) {
            await pool.query('ROLLBACK');
            return res.status(400).json({ error: "La Sala Ya Existe" });
        }

        const result = await pool.query(
            'INSERT INTO rooms (name, quantity_users, owner_id, active_users) VALUES ($1, $2, $3, 0) RETURNING *',
            [room_name, quantity_users, id_usuario]
        );
        const roomId = result.rows[0].id;

        await pool.query('INSERT INTO room_members (id_member, id_room) VALUES ($1, $2)', [id_usuario, roomId]);
        await pool.query('UPDATE rooms SET active_users = active_users + 1 WHERE id = $1', [roomId]);

        await pool.query('COMMIT');

        res.status(201).json({ message: "Sala Creada Exitosamente", roomid: roomId });
    } catch (error) {
        await pool.query('ROLLBACK');
        console.error('Error Creando La Sala', error);
        res.status(500).json({ error: "Error Creando La Sala" });
    }
});

router.post('/join_room', verificarToken, async (req, res) => {
    const {room_id} = req.body;

    const id_usuario = req.user.id

    if (!room_id) {
        return res.status(400).json({ error: "Todos los datos son obligatorios"});
    }

    try {
        const existingRoom = await pool.query("SELECT * FROM rooms WHERE id = $1", [room_id]);

        if (existingRoom.rows.length === 0) {
        return res.status(404).json({ error: "Sala No Encontrada" });
        }

        const { active_users, quantity_users } = existingRoom.rows[0];

        if (active_users >= quantity_users) {
        return res.status(400).json({ error: "Sala Llena" });
        }

        await pool.query("INSERT INTO room_members (id_member, id_room) VALUES ($1, $2)", [id_usuario, room_id]);
        await pool.query("UPDATE rooms SET active_users = active_users + 1 WHERE id = $1", [room_id]);


        const socket = req.io.sockets.sockets.get(req.user.socket_id);

        if (socket) {
            socket.join(room_id)
            req.io.to(numericRoomId).emit('userJoinedRoom', { room_name: roomName, username: req.user.name });
        }

        res.status(201).json({message: "Ingresando A La Sala"})
    } catch (error) {
        console.error("Error Ingresando a la sala", error)
        res.status(500).json({error: "Erros Uniendose A La Sala"})
    }
})

module.exports = router;