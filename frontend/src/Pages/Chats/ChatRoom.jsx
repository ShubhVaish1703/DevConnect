import ChatSidebar from "../../components/Chat/ChatSidebar";
import ChatWindow from "../../components/Chat/ChatWindow/ChatWindow";
import { useParams } from "react-router-dom";

const Chats = () => {
    const { chatId } = useParams();
    return (
        <div className="bg-slate-950 px-3 md:px-6 py-2 md:py-2 text-white mx-auto max-w-7xl">
            <div className="h-[82svh] md:h-[88vh] grid grid-cols-11 rounded-2xl border border-slate-800 bg-linear-to-b from-slate-900 to-slate-950 overflow-hidden">

                <div className="col-span-12 md:col-span-3 min-h-0 hidden md:block">
                    <ChatSidebar chatId={chatId} />
                </div>

                <div className="flex col-span-11 md:col-span-8 min-h-0">
                    <ChatWindow />
                </div>

            </div>
        </div>
    );
};

export default Chats;