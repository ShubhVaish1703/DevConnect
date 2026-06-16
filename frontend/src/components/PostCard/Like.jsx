import { useState } from "react";
import { ThumbsUp } from "lucide-react";
import toast from "react-hot-toast";
import axiosInstance from "../../utils/axios";

const Like = ({
    postId,
    isLiked,
    setIsLiked,
    likeCount,
    setLikeCount,
}) => {
    const [loading, setLoading] = useState(false);

    const handleLike = async () => {
        if (loading) return;

        // Save current state for rollback
        const prevLiked = isLiked;
        const prevLikeCount = likeCount;

        // Optimistic update
        const nextLiked = !isLiked;

        setIsLiked(nextLiked);
        setLikeCount(
            nextLiked
                ? likeCount + 1
                : Math.max(0, likeCount - 1)
        );

        try {
            setLoading(true);

            const res = await axiosInstance.post(
                `/post/like/${postId}`
            );

            // Sync with backend truth
            setIsLiked(res.data.liked);
            setLikeCount(res.data.likeCount);

        } catch (err) {
            // Rollback
            setIsLiked(prevLiked);
            setLikeCount(prevLikeCount);

            toast.error(
                err?.response?.data?.message ||
                "Failed to update like"
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <button
            onClick={handleLike}
            className={`flex flex-col items-center justify-center gap-0.5 py-2 rounded-lg transition cursor-pointer text-sm
                ${isLiked
                    ? "text-indigo-400"
                    : "text-slate-200 hover:bg-slate-800 hover:text-indigo-400"
                }
            `}
        >
            <ThumbsUp
                size={16}
                fill={isLiked ? "currentColor" : "none"}
            />

            <span>
                Like
            </span>
        </button>
    );
};

export default Like;