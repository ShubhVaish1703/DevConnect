const { default: mongoose } = require('mongoose');
const { userAuth } = require('../middlewares/auth');
const ConnectionRequest = require("../models/connectionRequest");
const Chat = require('../models/chat');
const Message = require('../models/message');
const chatRouter = require('express').Router();

// use to create a new chat
chatRouter.post("/chat/create", userAuth, async (req, res) => {
    try {
        const { targetUserId } = req.body;
        const currentUserId = req.user._id;

        // validate targetUserId
        if (!mongoose.isValidObjectId(targetUserId)) {
            throw new Error("Invalid target_user_id!");
        }

        if (currentUserId.equals(targetUserId)) {
            throw new Error("Cannot create chat with yourself!");
        }

        // check that the connection exist between two user ids
        const isConnected = await ConnectionRequest.exists({
            $or: [
                {
                    fromUserId: targetUserId,
                    toUserId: currentUserId,
                    status: "accepted"
                },
                {
                    fromUserId: currentUserId,
                    toUserId: targetUserId,
                    status: "accepted"
                }
            ]
        });

        if (!isConnected) {
            throw new Error("You are not connected with this user");
        }

        const chatKey = [currentUserId, targetUserId]
            .map(id => id.toString())
            .sort()
            .join("_");

        let chat = await Chat
            .findOne({ chatKey })
            .select("_id")
            .lean();

        if (chat) {
            return res.status(200).json({
                success: true,
                message: "Chat already exists",
                data: chat._id,
            });
        }

        try {
            chat = await Chat.create({
                chatKey,
                participants: [currentUserId, targetUserId],
                unreadCounts: {
                    [currentUserId]: 0,
                    [targetUserId]: 0
                }
            });
        }
        catch (err) {
            // Handles race condition
            if (err.code === 11000) {
                chat = await Chat.findOne({ chatKey })
                    .select("_id")
                    .lean();

                return res.status(200).json({
                    success: true,
                    message: "Chat already exists_",
                    data: chat._id,
                });
            }

            throw err;
        }

        return res.status(201).json({
            success: true,
            message: "Chat created successfully",
            data: chat._id,
        });

    } catch (err) {
        return res.status(400).json({
            success: false,
            message: err.message
        });
    }
});

// get route to fetch all my chats -> for sidebar
chatRouter.get("/chat", userAuth, async (req, res) => {
    try {
        const userId = req.user._id;

        const chats = await Chat
            .find({
                participants: userId
            })
            .populate(
                "participants",
                "fullName firstName slug photoUrl headline"
            )
            .populate({
                path: "lastMessage",
                select: "content senderId attachments createdAt isDeleted"
            })
            .sort({ lastMessageAt: -1 });

        const formattedChats = chats.map(chat => {
            let preview = "Start a conversation";

            if (chat.lastMessage) {
                if (chat.lastMessage.isDeleted) {
                    preview = "This message was deleted";
                } else if (chat.lastMessage.content?.trim()) {
                    preview = chat.lastMessage.content;
                }
                else if (chat.lastMessage.attachments?.length > 0) {
                    preview = "📎 Attachment";
                }
            }

            const hasLastMessage = !!chat.lastMessage;

            return {
                _id: chat._id,
                otherUser: chat.participants.find(
                    p => !p._id.equals(userId)
                ),
                isLastMessageMine: hasLastMessage
                    ? chat.lastMessage.senderId.equals(userId)
                    : null,
                preview,
                unreadCount:
                    chat.unreadCounts?.get(userId.toString()) || 0,
                lastMessageAt: chat.lastMessageAt
            };
        });

        return res.status(200).json({
            success: true,
            data: formattedChats
        });

    } catch (err) {
        return res.status(400).json({
            success: false,
            message: err.message
        });
    }
});

// get route to fetch messages of a chat
chatRouter.get('/chat/:chatId/messages', userAuth, async (req, res) => {
    try {
        const { chatId } = req.params;

        let limit = parseInt(req.query.limit) || 20;
        limit = Math.min(limit, 50);

        const { cursor } = req.query;

        const userId = req.user._id;

        if (!mongoose.isValidObjectId(chatId)) {
            throw new Error("Invalid chat id");
        }

        const chat = await Chat.findOne({
            _id: chatId,
            participants: userId,
        });

        if (!chat) {
            throw new Error("Chat not found");
        }

        const key = userId.toString();

        if ((chat.unreadCounts?.get(key) || 0) > 0) {
            chat.unreadCounts.set(key, 0);
            await chat.save();
        }

        const query = { chatId };

        if (cursor) {
            if (!mongoose.isValidObjectId(cursor)) {
                throw new Error("Invalid cursor");
            }

            query._id = {
                $lt: new mongoose.Types.ObjectId(cursor)
            };
        }

        const messages = await Message
            .find(query)
            .select(
                "content attachments senderId createdAt isDeleted"
            )
            .sort({ _id: -1 })
            .limit(limit + 1)
            .lean();

        const hasMore = messages.length > limit;

        if (hasMore) {
            messages.pop();
        }

        messages.reverse();
        const userIdString = userId.toString();

        const formattedMessages = messages.map(message => ({
            ...message,
            content: message.isDeleted
                ? "This message was deleted"
                : message.content,
            attachments: message.isDeleted
                ? []
                : message.attachments,
        }));

        const nextCursor = hasMore
            ? formattedMessages[0]._id
            : null;

        return res.status(200).json({
            success: true,
            data: {
                messages: formattedMessages,
                nextCursor,
                hasMore
            }
        });
    }
    catch (err) {
        return res.status(400).json({
            success: false,
            message: err.message
        });
    }
});

// post route to send a message
chatRouter.post('/chat/:chatId/message', userAuth, async (req, res) => {
    try {
        const { chatId } = req.params;
        const { content = "", attachments = [] } = req.body;
        const userId = req.user._id;

        if (!mongoose.isValidObjectId(chatId)) {
            throw new Error("Invalid chat id");
        }

        const chat = await Chat.findOne({
            _id: chatId,
            participants: userId,
        });

        if (!chat) {
            throw new Error("Chat not found");
        }

        // check that the two users are still connected, if not, they cannot send message to each other
        const currentUserId = userId;
        const receiverId = chat.participants.find((id) =>
            !id.equals(currentUserId)
        );

        const isConnected = await ConnectionRequest.exists({
            $or: [
                {
                    fromUserId: receiverId,
                    toUserId: currentUserId,
                    status: "accepted"
                },
                {
                    fromUserId: currentUserId,
                    toUserId: receiverId,
                    status: "accepted"
                }
            ]
        });

        if (!isConnected) {
            throw new Error("You are not connected with this user.");
        }

        const trimmedContent = content?.trim() || "";
        const safeAttachments = Array.isArray(attachments) ? attachments : [];

        if (!trimmedContent && safeAttachments.length === 0) {
            throw new Error("Message cannot be empty");
        }

        const message = await Message
            .create({
                chatId,
                senderId: userId,
                content: trimmedContent,
                attachments: safeAttachments,
            });

        const receiverKey =
            receiverId.toString();

        chat.lastMessage = message._id;
        chat.lastMessageAt = message.createdAt;

        chat.unreadCounts.set(
            receiverKey,
            (chat.unreadCounts.get(receiverKey) || 0) + 1
        );

        await chat.save();

        const formattedMessage = {
            _id: message._id,
            senderId: message.senderId,
            content: message.content,
            attachments: message.attachments,
            createdAt: message.createdAt,
            isDeleted: false,
        };

        return res.status(201).json({
            success: true,
            data: formattedMessage,
        });
    }
    catch (err) {
        return res.status(400).json({
            success: false,
            message: err.message
        });
    }
});

// delete route to delete a mesg
chatRouter.delete('/chat/:chatId/message/:messageId', userAuth, async (req, res) => {
    try {
        const { chatId, messageId } = req.params;
        const userId = req.user._id;

        if (
            !mongoose.isValidObjectId(chatId) ||
            !mongoose.isValidObjectId(messageId)
        ) {
            throw new Error("Invalid id");
        }

        const chat = await Chat.findOne({
            _id: chatId,
            participants: userId,
        });

        if (!chat) {
            throw new Error("Chat not found");
        }

        const message = await Message.findOne({
            _id: messageId,
            chatId,
        });

        if (!message) {
            throw new Error("Message not found");
        }

        if (!message.senderId.equals(userId)) {
            throw new Error(
                "You can only delete your own messages"
            );
        }

        if (message.isDeleted) {
            throw new Error(
                "Message already deleted"
            );
        }

        message.isDeleted = true;

        await message.save();

        return res.status(200).json({
            success: true,
            message: "Message deleted successfully",
            data: {
                _id: message._id,
                isDeleted: true,
            },
        });

    }
    catch (err) {
        return res.status(400).json({
            success: false,
            message: err.message,
        });
    }
});

module.exports = chatRouter;