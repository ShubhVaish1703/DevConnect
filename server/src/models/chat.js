const mongoose = require('mongoose');

const chatSchema = new mongoose.Schema({
    chatKey: {
        type: String,
        required: true,
        unique: true
    },
    participants: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    }],
    lastMessage: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Message"
    },
    unreadCounts: {
        type: Map,
        of: Number,
        default: {}
    },
    // Useful for sorting chats instantly
    lastMessageAt: {
        type: Date
    }
}, {
    timestamps: true
});

chatSchema.index({ participants: 1 });
chatSchema.index({ lastMessageAt: -1 });

const Chat = mongoose.model("Chat", chatSchema);
module.exports = Chat;