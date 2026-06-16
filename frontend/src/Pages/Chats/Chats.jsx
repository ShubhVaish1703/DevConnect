import React from "react";
import ChatSidebar from "../../components/Chat/ChatSidebar";
import EmptyChatState from "../../components/Chat/EmptyChatState";

const Chats = () => {
    return (
        <div className="bg-slate-950 px-3 md:px-6 py-2 md:py-2 text-white mx-auto max-w-7xl">
            <div className="h-[82vh] md:h-[88vh] grid grid-cols-11 rounded-2xl border border-slate-800 bg-linear-to-b from-slate-900 to-slate-950 overflow-hidden">

                <div className="col-span-12 md:col-span-3 min-h-0">
                    <ChatSidebar />
                </div>

                <div className="hidden md:flex md:col-span-8 min-h-0">
                    <EmptyChatState />
                </div>

            </div>
        </div>
    );
};

export default Chats;