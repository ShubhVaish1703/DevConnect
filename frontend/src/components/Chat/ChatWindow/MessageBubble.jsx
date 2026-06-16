import { useSelector } from "react-redux";

const MessageBubble = ({ message }) => {
    const { user } = useSelector((state) => state.user);

    const time = new Date(
        message.createdAt
    ).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
    });

    const isMine = message.senderId === user._id;

    return (
        <div
            className={`flex ${isMine
                ? "justify-end"
                : "justify-start"
                }`}
        >
            <div
                className={`
                    max-w-[80%] md:max-w-[70%]
                    px-3 py-1.5
                    shadow-sm
                    wrap-break-word
                    ${isMine
                        ? "bg-indigo-500 text-white rounded-2xl rounded-br-md"
                        : "bg-slate-800 text-white rounded-2xl rounded-bl-md"
                    }
                    ${message.isDeleted
                        ? "italic opacity-75"
                        : ""
                    }
                `}
            >
                <p className="text-sm whitespace-pre-wrap">
                    {message.content}
                </p>

                <div
                    className={`
                        mt-1 text-[11px]
                        flex justify-end
                        ${isMine
                            ? "text-blue-100"
                            : "text-slate-400"
                        }
                    `}
                >
                    {time}
                </div>
            </div>
        </div>
    );
};

export default MessageBubble;