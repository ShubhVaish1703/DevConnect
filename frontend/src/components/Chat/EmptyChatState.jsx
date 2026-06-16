import React from "react";
import { MessageCircle } from "lucide-react";

const EmptyChatState = () => {
    return (
        <div className="flex flex-col items-center justify-center h-full w-full">
            <MessageCircle size={40} />

            <h2 className="text-lg font-semibold mt-4">
                Start Messaging
            </h2>

            <p className="text-base-content/70 mt-2 text-sm">
                Select a conversation from the sidebar
                to start chatting.
            </p>
        </div>
    );
};

export default EmptyChatState;