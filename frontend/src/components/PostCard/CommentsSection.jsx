import { useState } from "react";
import {
    useInfiniteQuery,
    useMutation,
    useQueryClient,
} from "@tanstack/react-query";
import { useSelector } from "react-redux";
import { MoreHorizontal, SendHorizontal, Trash } from "lucide-react";
import axiosInstance from "../../utils/axios";
import toast from "react-hot-toast";
import { formatPostTime, getMediaUrl } from "../../utils/utils";
import { Link } from "react-router-dom";
import CommentText from "./CommentText";

const CommentsSection = ({
    postId,
    postAuthorId,
    setCommentCount,
}) => {
    const queryClient = useQueryClient();

    const { user } = useSelector(
        (state) => state.user
    );

    const [comment, setComment] = useState("");

    const handleSubmitComment = () => {
        const text = comment.trim();

        if (
            !text ||
            createCommentMutation.isPending
        ) {
            return;
        }

        createCommentMutation.mutate(text);
    };

    const {
        data,
        isLoading,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
    } = useInfiniteQuery({
        queryKey: ["comments", postId],

        initialPageParam: null,

        queryFn: async ({ pageParam }) => {
            const res = await axiosInstance.get(
                `/post/${postId}/comments`,
                {
                    params: {
                        cursor: pageParam,
                        limit: 5,
                    },
                }
            );

            return res.data;
        },

        getNextPageParam: (lastPage) =>
            lastPage.hasMore
                ? lastPage.nextCursor
                : undefined,
    });

    const createCommentMutation = useMutation({
        mutationFn: async (text) => {
            return axiosInstance.post(
                `/post/${postId}/comment`,
                { text }
            );
        },

        onSuccess: (_, text) => {
            const newComment = {
                _id: `temp-${Date.now()}`,
                text,
                commentedAt:
                    new Date().toISOString(),

                user: {
                    fullName: user.fullName,
                    photoUrl: user.photoUrl,
                    headline: user.headline,
                    slug: user.slug,
                },
            };

            queryClient.setQueryData(
                ["comments", postId],
                (oldData) => {
                    if (!oldData) return oldData;

                    const firstPage =
                        oldData.pages[0];

                    return {
                        ...oldData,

                        pages: [
                            {
                                ...firstPage,

                                count:
                                    firstPage.count +
                                    1,

                                data: [
                                    newComment,
                                    ...firstPage.data,
                                ],
                            },

                            ...oldData.pages.slice(
                                1
                            ),
                        ],
                    };
                }
            );

            setCommentCount(
                (prev) => prev + 1
            );

            setComment("");
        },

        onError: (err) => {
            toast.error(
                err?.response?.data?.message ||
                "Failed to add comment"
            );
        },
    });

    const deleteCommentMutation = useMutation({
        mutationFn: async (commentId) => {
            return axiosInstance.delete(
                `/comment/${commentId}`
            );
        },

        onMutate: async (commentId) => {
            // cancel ongoing refetches
            await queryClient.cancelQueries({
                queryKey: ["comments", postId],
            });

            const previousData =
                queryClient.getQueryData([
                    "comments",
                    postId,
                ]);

            // optimistic update: remove comment immediately
            queryClient.setQueryData(
                ["comments", postId],
                (oldData) => {
                    if (!oldData) return oldData;

                    return {
                        ...oldData,
                        pages: oldData.pages.map(
                            (page) => ({
                                ...page,
                                data: page.data.filter(
                                    (c) =>
                                        c._id !==
                                        commentId
                                ),
                                count:
                                    page.count > 0
                                        ? page.count - 1
                                        : 0,
                            })
                        ),
                    };
                }
            );

            // update post comment count
            setCommentCount((prev) =>
                Math.max(0, prev - 1)
            );

            return { previousData };
        },

        onError: (err, commentId, context) => {
            toast.error(
                err?.response?.data?.message ||
                "Failed to delete comment"
            );

            // rollback
            queryClient.setQueryData(
                ["comments", postId],
                context.previousData
            );

            setCommentCount((prev) => prev + 1);
        },

        onSettled: () => {
            queryClient.invalidateQueries({
                queryKey: ["comments", postId],
            });
        },
    });

    const canDeleteComment = (comment) => {
        return (
            comment.user._id === user._id || // comment owner
            postAuthorId === user._id        // post owner
        );
    };

    const comments =
        data?.pages.flatMap(
            (page) => page.data
        ) || [];

    return (
        <div className="border-t border-slate-800 mt-3 pt-4">
            {/* Add Comment */}

            <div className="flex gap-3">
                <img
                    src={getMediaUrl(
                        user?.photoUrl
                    )}
                    alt=""
                    className="w-10 h-10 rounded-full object-cover"
                />

                <div className="flex-1 flex gap-2 items-center">
                    <input
                        value={comment}
                        onChange={(e) =>
                            setComment(e.target.value)
                        }
                        onKeyDown={(e) => {
                            if (e.key === "Enter") {
                                e.preventDefault();
                                handleSubmitComment();
                            }
                        }}
                        placeholder="Add a comment..."
                        className="flex-1 bg-slate-900 border border-slate-700 rounded-full px-4 py-2 text-sm outline-none focus:border-indigo-500"
                    />

                    <button
                        disabled={
                            !comment.trim() ||
                            createCommentMutation.isPending
                        }
                        onClick={handleSubmitComment}
                        className="btn btn-primary btn-sm"
                    >
                        <SendHorizontal size={16} />
                    </button>
                </div>
            </div>

            {/* Comments */}

            <div className="mt-6 space-y-4">
                <p className="font-medium text-sm">
                    Comments
                </p>

                {comments.map((comment) => (
                    <div
                        key={comment._id}
                        className="flex gap-3"
                    >
                        <Link to={
                            comment.user._id == user._id ? '/profile' :
                                `/profile/${comment.user.slug}`
                        }>
                            <img
                                src={getMediaUrl(
                                    comment.user
                                        .photoUrl
                                )}
                                alt=""
                                className="w-8 h-8   rounded-full object-cover"
                            />
                        </Link>

                        <div className="flex-1 border-b pb-1 border-slate-800">

                            <div className="font-medium text-[13px] flex justify-between">
                                <Link to={
                                    comment.user._id == user._id ? '/profile' :
                                        `/profile/${comment.user.slug}`
                                }>
                                    {
                                        comment.user
                                            .fullName
                                    }
                                </Link>
                                {/* dropdown to delete */}
                                <div className="text-xs text-slate-400 flex items-start gap-2">
                                    {
                                        canDeleteComment(comment) && (
                                            <div className="dropdown dropdown-end">
                                                <MoreHorizontal size={16} role="button" tabIndex={0} className="cursor-pointer outline-none" />

                                                <ul
                                                    tabIndex={0}
                                                    className="menu menu-sm dropdown-content z-50 mt-2 w-32 rounded-lg border border-gray-800  bg-slate-900 text-slate-200 shadow-2xl"
                                                >
                                                    <li>
                                                        <div
                                                            onClick={() =>
                                                                deleteCommentMutation.mutate(
                                                                    comment._id
                                                                )
                                                            }
                                                            className="text-slate-200 hover:text-red-500"
                                                        >
                                                            <Trash size={14} />
                                                            Delete
                                                        </div>
                                                    </li>

                                                </ul>
                                            </div>
                                        )
                                    }


                                    <span className="text-[11px]">
                                        {
                                            formatPostTime(comment.commentedAt)
                                        }
                                    </span>
                                </div>

                            </div>

                            <p className="text-xs text-slate-400 mb-2">
                                {
                                    comment.user
                                        .headline
                                }
                            </p>

                            <CommentText text={comment.text} />
                        </div>
                    </div>

                ))}

                {isLoading && (
                    <div className="p-4 flex justify-center">
                        <span className="loading loading-spinner loading-md" />
                    </div>
                )}

                {!isLoading &&
                    comments.length === 0 && (
                        <div className="p-8 text-center text-base-content/60">
                            No comments yet
                        </div>
                    )}

                {hasNextPage && (
                    <button
                        onClick={() =>
                            fetchNextPage()
                        }
                        disabled={
                            isFetchingNextPage
                        }
                        className="w-full py-2 text-sm text-indigo-400 hover:text-indigo-300 cursor-pointer"
                    >
                        {isFetchingNextPage
                            ? "Loading..."
                            : "Load more comments"}
                    </button>
                )}
            </div>
        </div>
    );
};

export default CommentsSection;