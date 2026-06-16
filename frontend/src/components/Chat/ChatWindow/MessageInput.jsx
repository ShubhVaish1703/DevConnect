import { Paperclip, SendHorizontal, Smile } from "lucide-react";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
const EmojiPicker = lazy(() => import("emoji-picker-react"));
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import axiosInstance from "../../../utils/axios";
import { socket } from "../../../utils/socket";

const MessageInput = ({ otherUser, chatId, onMessageSent }) => {
    const [message, setMessage] = useState("");
    const [showEmojiPicker, setShowEmojiPicker] = useState(false);

    const emojiRef = useRef(null);
    const queryClient = useQueryClient();

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (emojiRef.current && !emojiRef.current.contains(event.target)) {
                setShowEmojiPicker(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleEmojiClick = (emojiData) => {
        setMessage((prev) => prev + emojiData.emoji);
    };

    const sendMessageMutation = useMutation({
        mutationFn: async (content) => {
            const res = await axiosInstance.post(`/chat/${chatId}/message`, { content });
            return res.data.data;
        },

        onSuccess: (newMessage) => {
            // 1. Append to the message list (newest page = last in pages array)
            queryClient.setQueryData(["messages", chatId], (oldData) => {
                if (!oldData) return oldData;
                const pages = [...oldData.pages];
                const lastIdx = pages.length - 1;
                pages[lastIdx] = {
                    ...pages[lastIdx],
                    messages: [...(pages[lastIdx].messages || []), newMessage],
                };
                return { ...oldData, pages };
            });

            // 2. Update sidebar chat item immediately — no refetch needed
            queryClient.setQueryData(["chats"], (oldChats) => {
                if (!oldChats) return oldChats;
                const updatedChats = oldChats.map((chat) => {
                    if (chat._id !== chatId) return chat;

                    return {
                        ...chat,
                        preview: newMessage.content,
                        lastMessageAt: newMessage.createdAt,
                        isLastMessageMine: true,
                        unreadCount: 0,
                    };
                });

                // sort AFTER update (most recent first)
                updatedChats.sort((a, b) => {
                    return new Date(b.lastMessageAt) - new Date(a.lastMessageAt);
                });

                return updatedChats;
            });

            onMessageSent?.();

            // 3. Notify the receiver via socket
            socket.emit("send_message", {
                chatId,
                messageId: newMessage._id,
            });

            setMessage("");
            setShowEmojiPicker(false);
        },

        onError: (err) => {
            console.log(err);
            toast.error(err?.response?.data?.message || "Failed to send message");
        },
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        const trimmed = message.trim();
        if (!trimmed || sendMessageMutation.isPending) return;
        sendMessageMutation.mutate(trimmed);
    };

    if (!otherUser) {
        return (
            <div className="h-14 border-t border-slate-800 animate-pulse gap-3 p-2 w-full flex justify-center items-center">
                <div className="h-8 w-full bg-slate-800 rounded" />
                <div className="h-8 w-12 bg-slate-800 rounded" />
            </div>
        );
    }

    return (
        <div className="border-t border-slate-800 p-1 shrink-0 relative">
            <div className="flex items-center gap-3">
                <div className="flex items-center flex-1 bg-slate-900 border border-slate-700 rounded-2xl px-3 transition-colors focus-within:border-slate-500">
                    <button
                        type="button"
                        className="text-slate-400 hover:text-slate-200 transition cursor-pointer"
                    >
                        <Paperclip size={18} />
                    </button>

                    <div ref={emojiRef} className="relative flex items-center">
                        <button
                            type="button"
                            onClick={() => setShowEmojiPicker((prev) => !prev)}
                            className="ml-2 text-slate-400 hover:text-slate-200 transition cursor-pointer"
                        >
                            <Smile size={18} />
                        </button>

                        {showEmojiPicker && (
                            <div className="absolute bottom-12 -left-6.25 md:left-0 z-50">
                                <Suspense fallback={<div className="w-64 h-64 bg-slate-800 rounded animate-pulse" />}>
                                    <EmojiPicker
                                        theme="dark"
                                        lazyLoadEmojis
                                        onEmojiClick={handleEmojiClick}
                                        previewConfig={{ showPreview: false }}
                                    />
                                </Suspense>
                            </div>
                        )}
                    </div>

                    <form onSubmit={handleSubmit} className="flex items-center flex-1">
                        <input
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            placeholder={`Message ${otherUser.fullName}`}
                            className="flex-1 bg-transparent px-3 py-3 text-sm outline-none placeholder:text-slate-500"
                        />

                        {message.trim() && (
                            <button
                                type="submit"
                                disabled={sendMessageMutation.isPending}
                                className="h-9 w-9 flex items-center justify-center rounded-lg bg-indigo-500 hover:bg-indigo-600 transition cursor-pointer"
                            >
                                <SendHorizontal size={16} />
                            </button>
                        )}
                    </form>
                </div>
            </div>
        </div>
    );
};

export default MessageInput;