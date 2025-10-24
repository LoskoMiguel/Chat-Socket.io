const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const socketConfig = require('./src/config/socket');

const app = express();
app.use(cors());
app.use(express.json());

app.use((req, res, next) => {
  req.io = io;
  next();
});

app.use('/auth', require('./src/routes/auth'));
app.use('/dashboard', require('./src/routes/dashboard'));
app.use('/rooms', require('./src/routes/rooms'));

const PORT = process.env.PORT || 3000;

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });
socketConfig(io);

server.listen(PORT, () => {
  console.log(`🔥 Server running on port ${PORT}`);
});

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} is already in use. Set a different PORT in your environment or stop the process using it.`);
  } else {
    console.error('Server failed to start:', error);
  }
  process.exit(1);
});
