module.exports = (io, socket) => {
  socket.on('joinSala', (salaid) => {
    if (!salaid) return;
    socket.join(String(salaid));
  });

  socket.on('mensajeSala', (data) => {
    const { salaid, nombre, mensaje } = data;
    if (!salaid || !mensaje) return;
    const room = String(salaid);
    console.log(`Mensaje recibido en la sala ${room} de ${nombre}: ${mensaje}`);
    io.to(room).emit('mensajeSala', { salaid: room, nombre, mensaje });
  });
};
