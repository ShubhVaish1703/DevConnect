import { useEffect, useRef } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import axiosInstance from "../../utils/axios";
import { LoaderCircle } from "lucide-react";
import PostCard from "../../components/PostCard/PostCard";

const UserPosts = ({ user }) => {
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
        queryKey: ["user-posts"],

        initialPageParam: null,

        queryFn: async ({ pageParam }) => {
            const res = await axiosInstance.get(
                `/posts/get-posts/${user._id}`,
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
            <div className="flex h-[30vh] items-center justify-center gap-2">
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
        <div className=" space-y-4 p-3 md:p-6 bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
            <h1 className="text-xl font-semibold text-slate-100">
                Recent Posts
            </h1>

            {/* POSTS */}
            {posts.map((post) => (
                <PostCard
                    key={post._id}
                    post={post}
                />
            ))}

            {
                posts.length == 0 && (
                    <div className="text-center py-2 text-slate-400">
                        No posts
                    </div>
                )}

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

            {/* END */}
            {!hasNextPage &&
                posts.length > 0 && (
                    <div className="text-center py-2 text-slate-400">
                        No more posts
                    </div>
                )}
        </div>
    );
};

export default UserPosts;


