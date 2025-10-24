const socketHandlers = require('../sockets');
const jwt = require("jsonwebtoken");
const pool = require("../../db/db");

module.exports = (io) => {
  io.on('connection', (socket) => {
    console.log(`🟢 Usuario conectado: ${socket.id}`);

    socket.on('asignSocketId', async (token) => {
      try {
        const user = jwt.verify(token, process.env.JWT_SECRET);
        socket.userId = user.id;
        console.log(`✅ Usuario autenticado: ${user.id} con socket ID: ${socket.id}`);

        await pool.query('UPDATE users SET socket_id = $1 WHERE id = $2', [socket.id, user.id]);
      } catch (error) {
        console.error('Error al asignar socket ID:', error);
      }
    });

    socketHandlers(io, socket);

    socket.on('disconnect', async () => {
      console.log(`🔴 Usuario desconectado: ${socket.id}`);
      try {
        if (!socket.userId) {
          console.warn("Socket desconectado sin userId asignado");
          return;
        }

        const delete_room_member = await pool.query(
          'DELETE FROM room_members WHERE id_member = $1 RETURNING id_room',
          [socket.userId]
        );

        if (delete_room_member.rows.length === 0) {
          console.log("Usuario no estaba en ninguna sala");
          return;
        }

        const roomid = delete_room_member.rows[0].id_room;

        await pool.query(
          'UPDATE rooms SET active_users = GREATEST(active_users - 1, 0) WHERE id = $1',
          [roomid]
        );

        await pool.query('UPDATE users SET socket_id = NULL, in_room = FALSE WHERE socket_id = $1', [socket.id]);

      } catch (error) {
        console.error('Error al limpiar socket ID:', error);
      }
    });
  });
};
