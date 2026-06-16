import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useParams } from "react-router-dom";
import ChatHeader from "./ChatHeader";
import MessageList from "./MessageList";
import MessageInput from "./MessageInput";
import axiosInstance from "../../../utils/axios";
import { useState } from "react";
import { useEffect } from "react";

const ChatWindow = () => {
    const { chatId } = useParams();
    const queryClient = useQueryClient();
    const [scrollToBottomTrigger, setScrollToBottomTrigger] = useState(0);

    useEffect(() => {
        return () => {
            queryClient.removeQueries({ queryKey: ["messages", chatId] });
        };
    }, [chatId, queryClient]);

    const { data: chats = [] } = useQuery({
        queryKey: ["chats"],
        queryFn: async () => {
            const res = await axiosInstance.get("/chat");
            return res.data.data;
        },
        staleTime: 1000 * 60,
    });

    const activeChat = chats.find(
        (chat) => chat._id === chatId
    );

    useEffect(() => {
        if (!chatId) return;

        queryClient.setQueryData(
            ["chats"],
            (oldChats) => {
                if (!oldChats) return oldChats;

                return oldChats.map(chat => {
                    if (chat._id === chatId &&
                        chat.unreadCount > 0) {
                        return {
                            ...chat,
                            unreadCount: 0,
                        };
                    }
                    return chat;
                });
            }
        );
    }, [chatId, queryClient]);

    return (
        <div className="h-full w-full flex flex-col">
            <ChatHeader
                user={activeChat?.otherUser}
            />

            <MessageList
                key={chatId}
                chatId={chatId}
                scrollToBottomTrigger={scrollToBottomTrigger}
                setScrollToBottomTrigger={setScrollToBottomTrigger}
            />

            <MessageInput
                otherUser={activeChat?.otherUser}
                chatId={chatId}
                onMessageSent={() =>
                    setScrollToBottomTrigger(prev => prev + 1)
                }
            />
        </div>
    );
};

export default ChatWindow;