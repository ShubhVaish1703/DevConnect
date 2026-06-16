import { io } from "socket.io-client";
import { BASE_URL } from "./constants";

const SOCKET_URL = BASE_URL;

export const socket = io(SOCKET_URL, {
    autoConnect: false,
    withCredentials: true,
});

export const connectSocket = (userId) => {
    if (!socket.connected) {
        socket.connect();

        socket.emit("join_chat", userId);
    }
};

export const disconnectSocket = () => {
    if (socket.connected) {
        socket.disconnect();
    }
}; 