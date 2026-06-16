import { Link } from "react-router-dom";
import { capitalizeFirstLetter, getMediaUrl } from "../../utils/utils";

const ChatListItem = ({ chat, activeChatId }) => {
    return (
        <Link
            to={`/chats/${chat._id}`}
            className={
                `flex items-center gap-3 rounded-lg p-1
                ${activeChatId === chat._id
                    ? "bg-indigo-800/40"
                    : chat.unreadCount > 0
                        ? "bg-slate-800"
                        : "hover:bg-slate-800/50"
                }
        `}
        >
            <img
                src={getMediaUrl(chat?.otherUser?.photoUrl)}
                alt={chat?.otherUser?.fullName}
                className="w-10 h-10 rounded-full object-cover"
            />

            <div className="flex-1 min-w-0">
                <h3 className="text-sm font-semibold truncate">
                    {capitalizeFirstLetter(chat.otherUser.fullName)}
                </h3>

                <p className="text-xs text-slate-400 font-medium  truncate mt-0.5">
                    {chat?.isLastMessageMine != null && (chat?.isLastMessageMine ? "You: " : chat.otherUser.firstName + ": ")}
                    {chat.preview}
                </p>
            </div>


            {chat.unreadCount > 0 && (
                <div className="flex flex-col items-end gap-1">
                    <div className="min-w-5 h-5 px-1 rounded-full bg-indigo-500 text-white text-[11px] font-semibold flex items-center justify-center">
                        {chat.unreadCount > 99
                            ? "99+"
                            : chat.unreadCount}
                    </div>
                </div>
            )}
        </Link>
    );
};

export default ChatListItem;