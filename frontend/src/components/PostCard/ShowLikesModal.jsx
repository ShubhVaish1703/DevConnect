import { useState, useEffect } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useInView } from "react-intersection-observer";
import axiosInstance from "../../utils/axios";
import { formatCount, formatPostTime, getMediaUrl } from "../../utils/utils";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";

const ShowLikesModal = ({ likeCount, postId }) => {
    const [isOpen, setIsOpen] = useState(false);
    const { user } = useSelector((state) => state.user);

    const { ref, inView } = useInView({
        threshold: 0,
    });

    const {
        data,
        isLoading,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
    } = useInfiniteQuery({
        queryKey: ["post-likes", postId],

        enabled: isOpen,

        initialPageParam: null,

        staleTime: 30 * 1000, // 30 seconds

        queryFn: async ({ pageParam }) => {
            const res = await axiosInstance.get(
                `/post/${postId}/likes`,
                {
                    params: {
                        cursor: pageParam,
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

    useEffect(() => {
        if (
            inView &&
            hasNextPage &&
            !isFetchingNextPage
        ) {
            fetchNextPage();
        }
    }, [
        inView,
        hasNextPage,
        isFetchingNextPage,
        fetchNextPage,
    ]);

    const likes =
        data?.pages.flatMap((page) => page.data) || [];

    return (
        <>
            <button
                onClick={() => setIsOpen(true)}
                className="cursor-pointer hover:underline text-sm"
            >
                {formatCount(likeCount)}{" "}
                {likeCount === 1
                    ? "reaction"
                    : "reactions"}
            </button>

            {isOpen && (
                <dialog className="modal modal-open">
                    <div className="modal-box max-w-md p-0">

                        {/* Header */}
                        <div className="sticky top-0 z-10 bg-base-100 border-b border-base-300 px-5 py-2 flex items-center justify-between">
                            <h3 className="font-semibold text-lg">
                                Reactions
                            </h3>

                            <button
                                onClick={() =>
                                    setIsOpen(false)
                                }
                                className="btn btn-sm btn-ghost btn-circle"
                            >
                                ✕
                            </button>
                        </div>

                        {/* Content */}
                        <div className="max-h-110 overflow-y-auto">

                            {isLoading && (
                                <div className="p-8 flex justify-center">
                                    <span className="loading loading-spinner loading-md" />
                                </div>
                            )}

                            {!isLoading &&
                                likes.length === 0 && (
                                    <div className="p-8 text-center text-base-content/60">
                                        No reactions yet
                                    </div>
                                )}

                            {likes.map((like) => (
                                <Link key={like._id} to={
                                    like.user._id == user._id ? '/profile' :
                                        `/profile/${like.user.slug}`
                                }>
                                    <div
                                        className="flex items-center gap-3 px-5 py-3 hover:bg-base-200 transition-colors"
                                    >
                                        <img
                                            src={getMediaUrl(
                                                like.user.photoUrl
                                            )}
                                            alt={
                                                like.user.fullName
                                            }
                                            className="h-12 w-12 rounded-full object-cover"
                                        />

                                        <div className="min-w-0 flex-1 border-b pb-2.5 border-slate-700">
                                            <p className="flex justify-between">
                                                <span className="font-medium truncate">
                                                    {
                                                        like.user
                                                            .fullName
                                                    }
                                                </span>
                                                <span className="text-xs text-slate-400 ">
                                                    {
                                                        formatPostTime(like.likedAt)
                                                    }
                                                </span>
                                            </p>

                                            {like.user
                                                .headline && (
                                                    <p className="text-[11px] text-base-content/70 truncate">
                                                        {
                                                            like.user
                                                                .headline
                                                        }
                                                    </p>
                                                )}
                                        </div>
                                    </div>
                                </Link>
                            ))}

                            {/* Infinite Scroll Trigger */}
                            {hasNextPage && (
                                <div
                                    ref={ref}
                                    className="h-8"
                                />
                            )}

                            {/* Next Page Loader */}
                            {isFetchingNextPage && (
                                <div className="py-4 flex justify-center">
                                    <span className="loading loading-spinner loading-sm" />
                                </div>
                            )}

                            {/* End Message */}
                            {!hasNextPage &&
                                likes.length > 0 && (
                                    <div className="py-4 text-center text-sm text-base-content/60">
                                        No more reactions
                                    </div>
                                )}
                        </div>
                    </div>

                    <div
                        className="modal-backdrop"
                        onClick={() =>
                            setIsOpen(false)
                        }
                    />
                </dialog>
            )}
        </>
    );
};

export default ShowLikesModal;