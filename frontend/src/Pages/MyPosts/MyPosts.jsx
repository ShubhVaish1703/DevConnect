import { useEffect, useRef } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import axiosInstance from "../../utils/axios";
import { LoaderCircle } from "lucide-react";
import PostCard from "../../components/PostCard/PostCard";

const MyPosts = () => {
    const observerRef = useRef(null);

    // Infinite Query (CURSOR BASED)
    const {
        data,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
        isLoading,
        error,
    } = useInfiniteQuery({
        queryKey: ["my-posts"],

        initialPageParam: null,

        queryFn: async ({ pageParam }) => {
            const res = await axiosInstance.get(
                "/posts/get-my-posts",
                {
                    params: {
                        cursor: pageParam,
                        limit: 5,
                    },
                }
            );

            return res.data;
        },

        // next cursor from backend
        getNextPageParam: (lastPage) => {
            return lastPage.hasMore
                ? lastPage.nextCursor
                : undefined;
        },
    });

    const posts =
        data?.pages.flatMap(
            (page) => page.data
        ) || [];

    // Intersection Observer
    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (
                    entry.isIntersecting &&
                    hasNextPage &&
                    !isFetchingNextPage
                ) {
                    fetchNextPage();
                }
            },
            {
                threshold: 0.5,
            }
        );

        const current = observerRef.current;

        if (current) {
            observer.observe(current);
        }

        return () => {
            if (current) {
                observer.unobserve(current);
            }
        };
    }, [
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
    ]);

    // UI STATES

    if (isLoading) {
        return (
            <div className="flex h-[90vh] items-center justify-center gap-2">
                <LoaderCircle className="animate-spin w-4 h-4" />
                Loading...
            </div>
        );
    }

    if (error) {
        return (
            <div className="text-center py-10 text-red-500">
                Failed to load posts
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-950 px-3 md:px-6 py-5 md:py-10 text-white">
            <div className="max-w-2xl mx-auto space-y-4">

                {/* POSTS */}
                {posts.map((post) => (
                    <PostCard
                        key={post._id}
                        post={post}
                    />
                ))}

                {/* observer ref */}
                <div
                    ref={observerRef}
                    className="h-10"
                />

                {/* LOADING */}
                {isFetchingNextPage && (
                    <div className="text-center py-4 flex justify-center items-center gap-2 text-sm">
                        <LoaderCircle className="animate-spin w-4 h-4" />
                        Loading more...
                    </div>
                )}
                {/* No data */}
                {
                    posts.length == 0 && (
                        <div className="text-center py-8 text-slate-300">
                            <p>
                                No posts to show!
                            </p>
                        </div>
                    )
                }

                {/* END */}
                {!hasNextPage &&
                    posts.length > 0 && (
                        <div className="text-center py-4 text-slate-400">
                            No more posts
                        </div>
                    )}
            </div>
        </div>
    );
};

export default MyPosts;