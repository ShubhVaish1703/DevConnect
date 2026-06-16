import { useEffect, useRef, useState } from "react";

const PostDescription = ({ description }) => {
    const [expanded, setExpanded] = useState(false);
    const [showMoreButton, setShowMoreButton] = useState(false);

    const textRef = useRef(null);

    useEffect(() => {
        const element = textRef.current;

        if (!element) return;

        setShowMoreButton(
            element.scrollHeight > element.clientHeight
        );
    }, [description]);

    return (
        <div className="pt-2 pb-4">
            <p
                ref={textRef}
                className={`text-sm whitespace-pre-wrap wrap-break-word ${!expanded ? "line-clamp-3" : ""
                    }`}
            >
                {description}
            </p>

            {showMoreButton && (
                <button
                    onClick={() => setExpanded((prev) => !prev)}
                    className="mt-1 text-sm font-medium text-gray-500 hover:text-gray-700 cursor-pointer"
                >
                    {expanded ? "Show less" : "...more"}
                </button>
            )}
        </div>
    );
};

export default PostDescription;