import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, useMemo, useEffect } from "react";

import ChatListItem from "./ChatListItem";
import axiosInstance from "../../utils/axios";
import { Search } from "lucide-react";
import { socket } from "../../utils/socket";

const ChatSidebar = ({ chatId: activeChatId }) => {
    const [search, setSearch] = useState("");
    const queryClient = useQueryClient();

    const {
        data: chats = [],
        isLoading,
        isError,
        error,
    } = useQuery({
        queryKey: ["chats"],
        queryFn: async () => {
            const res = await axiosInstance.get("/chat");
            return res.data.data;
        },
        staleTime: 1000 * 60,
    });

    // SOCKET: update sidebar in real-time when a message arrives
    useEffect(() => {
        const handleReceiveMessage = ({ chatId, message }) => {
            queryClient.setQueryData(["chats"], (oldChats) => {
                if (!oldChats) return oldChats;

                const isActive = chatId === activeChatId;

                const updated = oldChats.map((chat) => {
                    if (chat._id !== chatId) return chat;
                    return {
                        ...chat,
                        preview: message.content,
                        lastMessageAt: message.createdAt,
                        isLastMessageMine: false,
                        // Don't increment unread count if user is currently in this chat
                        unreadCount: isActive ? 0 : (chat.unreadCount || 0) + 1,
                    };
                });

                // Bubble the updated chat to the top of the list
                const idx = updated.findIndex((c) => c._id === chatId);
                if (idx > 0) {
                    const [moved] = updated.splice(idx, 1);
                    updated.unshift(moved);
                }

                return updated;
            });
        };

        socket.on("receive_message", handleReceiveMessage);
        return () => socket.off("receive_message", handleReceiveMessage);
    }, [activeChatId, queryClient]);

    const filteredChats = useMemo(() => {
        const searchTerm = search.trim().toLowerCase();
        if (!searchTerm) return chats;
        return chats.filter((chat) =>
            chat.otherUser?.fullName?.toLowerCase().includes(searchTerm)
        );
    }, [chats, search]);

    if (isLoading) {
        return (
            <div className="border-r border-slate-800 min-h-full w-full">
                <div className="border-b border-slate-800 py-4 px-4">
                    <h2 className="font-semibold text-base">Chats</h2>
                </div>
                <div className="py-2 px-4 space-y-4 mt-4">
                    {[...Array(8)].map((_, idx) => (
                        <div key={idx} className="animate-pulse flex gap-3">
                            <div className="w-10 h-10 rounded-full bg-slate-800" />
                            <div className="flex-1">
                                <div className="h-4 w-32 bg-slate-800 rounded mb-2" />
                                <div className="h-3 w-24 bg-slate-800 rounded" />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    if (isError) {
        return (
            <div className="border-r border-slate-800 min-h-full">
                <div className="border-b border-slate-800 py-2 px-4">
                    <h2 className="font-semibold text-base">Chats</h2>
                </div>
                <div className="overflow-y-auto px-4 py-2">
                    <div className="text-sm text-red-500">
                        {error?.message || "Failed to load chats"}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="h-full border-r border-slate-800 flex flex-col">
            {/* Header */}
            <div className="border-b border-slate-800 shrink-0">
                <div className="h-14 py-3 px-4 flex justify-between items-center gap-2.5 flex-wrap">
                    <h2 className="font-semibold text-base">Chats</h2>

                    <div className="relative flex md:hidden lg:flex">
                        <Search
                            size={16}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                        />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search Chats..."
                            className="w-50 rounded-md border border-slate-700 bg-slate-800 py-1.5 pl-9 pr-3 text-sm text-white placeholder:text-slate-400 outline-none focus:border-indigo-500"
                        />
                    </div>
                </div>
            </div>

            {/* Scrollable List */}
            <div className="flex-1 min-h-0 overflow-y-auto px-4 py-3 custom-scrollbar">
                {filteredChats.length === 0 ? (
                    <div className="text-slate-400 text-sm">
                        {search.trim() ? "No matching chats found!" : "No conversations yet!"}
                    </div>
                ) : (
                    <div className="space-y-2">
                        {filteredChats.map((chat) => (
                            <ChatListItem
                                key={chat._id}
                                chat={chat}
                                activeChatId={activeChatId}
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ChatSidebar;