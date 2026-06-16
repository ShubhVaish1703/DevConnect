import {
    MoreHorizontal,
    MessageCircle,
    Repeat2,
    Send,
    Pencil,
    Trash,
} from "lucide-react";
import PostMedia from "./PostMedia";
import { formatCount, formatPostTime, getMediaUrl } from "../../utils/utils";
import PostDescription from "./PostDescription";
import { Link } from 'react-router-dom';
import Like from "./Like";
import { useState } from "react";
import ShowLikesModal from "./ShowLikesModal";
import CommentsSection from "./CommentsSection";
import { useSelector } from "react-redux";
import DeletePost from "./DeletePost";

const PostCard = ({ post }) => {
    const [isLiked, setIsLiked] = useState(post.isLiked);
    const [likeCount, setLikeCount] = useState(post.likeCount);
    const [showComments, setShowComments] = useState(false);
    const [commentCount, setCommentCount] = useState(post.commentCount);
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);

    const { user } = useSelector(
        (state) => state.user
    );

    return (
        <div className="mx-auto max-w-154 rounded-lg border text-white border-slate-800 bg-slate-900 p-2 md:p-4 shadow-xl overflow-hidden">
            {/* Header */}
            <div className="flex justify-between items-start pb-2">
                <Link to={
                    post.author._id == user._id ? '/profile' :
                        `/profile/${post.author.slug}`
                }>
                    <div className="flex gap-3">
                        <img
                            src={getMediaUrl(post?.author?.photoUrl)}
                            alt={post.author.fullName}
                            className="w-12 h-12 rounded-full object-cover"
                        />

                        <div>
                            <h3 className="font-semibold">
                                {post.author.fullName}
                            </h3>

                            <p className="text-xs text-slate-300 line-clamp-2">
                                {post.author?.headline}
                            </p>

                            <p className="text-xs text-slate-300 mt-1">
                                {formatPostTime(post.createdAt)}
                            </p>
                        </div>
                    </div>
                </Link>

                {
                    post.author._id === user._id &&
                    <>
                        <div className="dropdown dropdown-end">
                            <MoreHorizontal size={20} role="button" tabIndex={0} className="cursor-pointer outline-none" />

                            <ul
                                tabIndex={0}
                                className="menu menu-sm dropdown-content z-50 mt-2 w-56 rounded-lg border border-gray-800  bg-slate-900 p-1.5 text-slate-200 shadow-2xl"
                            >
                                <Link to={`/post/my-posts/edit/${post._id}`}>
                                    <li>
                                        <div
                                            className="rounded-lg text-slate-200 hover:bg-slate-800 hover:text-indigo-400"
                                        >
                                            <Pencil size={14} />
                                            Edit
                                        </div>
                                    </li>
                                </Link>

                                <li>
                                    <div
                                        onClick={() =>
                                            setDeleteModalOpen(true)
                                        }
                                        className="rounded-lg text-slate-200 hover:bg-slate-800 hover:text-red-400"
                                    >
                                        <Trash size={14} />
                                        Delete
                                    </div>
                                </li>
                            </ul>
                        </div>
                        <DeletePost
                            postId={post._id}
                            isOpen={deleteModalOpen}
                            onClose={() =>
                                setDeleteModalOpen(false)
                            }
                        />
                    </>
                }
            </div>

            {/* Description */}
            {
                post.description &&
                <PostDescription
                    description={post.description}
                />
            }

            {/* Images */}
            <PostMedia images={post.images} />

            {/* Stats */}
            <div className="px-4 py-2 flex justify-between text-sm text-slate-300 border-b border-slate-200">
                {
                    likeCount > 0 &&
                    <ShowLikesModal
                        likeCount={likeCount}
                        postId={post._id}
                    />
                }
                {
                    commentCount > 0 &&
                    <span>
                        {formatCount(commentCount)}
                        {" "}
                        {commentCount === 1
                            ? "comment"
                            : "comments"}
                    </span>
                }
            </div>

            {/* Actions */}
            <div className="grid grid-cols-4 p-">
                <Like
                    postId={post._id}
                    isLiked={isLiked}
                    setIsLiked={setIsLiked}
                    likeCount={likeCount}
                    setLikeCount={setLikeCount}
                />

                <button
                    onClick={() => setShowComments(prev => !prev)}
                    className="flex flex-col items-center justify-center gap-0.5 py-2 rounded-lg text-slate-200 hover:bg-slate-800 hover:text-indigo-400 transition cursor-pointer text-sm"
                >
                    <MessageCircle fill="black" size={16} />
                    Comment
                </button>

                <button className="flex flex-col items-center justify-center gap-0.5 py-2 rounded-lg text-slate-200 hover:bg-slate-800 hover:text-indigo-400 transition cursor-pointer text-sm">
                    <Repeat2 fill="black" size={16} />
                    Repost
                </button>

                <button className="flex flex-col items-center justify-center gap-0.5 py-2 rounded-lg text-slate-200 hover:bg-slate-800 hover:text-indigo-400 transition cursor-pointer text-sm">
                    <Send fill="black" size={16} />
                    Send
                </button>
            </div>

            {
                showComments && (
                    <CommentsSection
                        postId={post._id}
                        postAuthorId={post.author._id}
                        setCommentCount={setCommentCount}
                    />
                )
            }
        </div>
    );
}

export default PostCard;