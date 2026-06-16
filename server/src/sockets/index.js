const { Server } = require("socket.io");
const corsOptions = require("../config/cors");
const chatSocket = require("./chat.socket");

let io;

const initSocket = (server) => {
    io = new Server(server, {
        cors: corsOptions,
    });

    io.on("connection", (socket) => {
        // console.log("User connected:", socket.id);
        chatSocket(io, socket);
    });
};

const getIO = () => io;

module.exports = { initSocket, getIO };