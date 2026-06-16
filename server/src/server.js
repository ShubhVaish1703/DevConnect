const http = require("http");
const app = require("./app");
const connectDB = require('./config/database');
const { initSocket } = require("./sockets");

require("dotenv").config();

const server = http.createServer(app);

// initialize socket
initSocket(server);

connectDB()
    .then(() => {
        server.listen(process.env.PORT, () => {
            console.log(`Server running on port ${process.env.PORT}`);
        });
    })
    .catch((err) => {
        console.log("Database connection failed!", err);
    });