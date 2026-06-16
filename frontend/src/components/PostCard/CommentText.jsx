import { useState } from "react";

const CommentText = ({ text }) => {
    const [expanded, setExpanded] = useState(false);

    const shouldShowToggle = text.length > 120;

    return (
        <div>
            <p
                className={`text-[13px] wrap-break-word ${expanded ? "" : "line-clamp-3"
                    }`}
            >
                {text}
            </p>

            {shouldShowToggle && (
                <button
                    onClick={() => setExpanded(!expanded)}
                    className="mt-1 text-xs font-medium text-slate-400 hover:text-indigo-400 cursor-pointer"
                >
                    {expanded ? "Show less" : "...more"}
                </button>
            )}
        </div>
    );
};

export default CommentText;