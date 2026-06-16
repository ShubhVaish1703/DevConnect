const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema({
    chatId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Chat",
        required: true,
        index: true
    },

    senderId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    content: {
        type: String,
        trim: true,
        default: "",
    },

    attachments: [{
        url: {
            type: String,
            required: true
        },
        name: String,
        size: Number,
        mimeType: String
    }],

    isDeleted: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

// Fetch messages of a chat efficiently
messageSchema.index({
    chatId: 1,
    _id: -1
});

const Message = mongoose.model("Message", messageSchema);

module.exports = Message;