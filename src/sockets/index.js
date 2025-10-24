const chat = require('./chat');

module.exports = (io, socket) => {
    chat(io, socket);
}