const Chat = require("../models/chat");
const Message = require("../models/message");

module.exports = (io, socket) => {

    // user joins their personal room
    socket.on("join_chat", (userId) => {
        socket.join(userId);
    });

    // send message in real time
    socket.on("send_message", async ({ chatId, messageId }) => {
        try {
            if (!chatId || !messageId) return;

            const message = await Message.findById(messageId)
                .lean();

            if (!message) return;

            const chat = await Chat.findById(chatId)
                .select("participants")
                .lean();

            if (!chat) return;

            const senderId = message.senderId.toString();

            chat.participants.forEach((userId) => {
                const uid = userId.toString();

                if (uid !== senderId) {
                    io.to(uid).emit("receive_message", {
                        chatId,
                        message,
                    });
                }
            });

        }
        catch (err) {
            console.error("socket send_message error:", err);
        }
    });

    socket.on("disconnect", () => {
        // console.log("User disconnected:", socket.id);
    });
};