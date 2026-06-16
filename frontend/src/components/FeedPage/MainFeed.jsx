import { useEffect, useRef } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import axiosInstance from "../../utils/axios";
import { LoaderCircle } from "lucide-react";
import PostCard from "../../components/PostCard/PostCard";
import CreatePostDummy from "./CreatePostDummy";
import UserInfo from "./UserInfo";
import RecentConnections from "./RecentConnections";

const MainFeed = () => {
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
        queryKey: ["feed"],

        initialPageParam: {
            mode: "primary",
            primary: null,
            discovery: null,
        },

        queryFn: async ({ pageParam }) => {
            const res = await axiosInstance.get(
                "/posts/get-my-feed",
                {
                    params: {
                        limit: 5,

                        mode:
                            pageParam?.mode ||
                            "primary",

                        primaryCursor:
                            pageParam?.primary
                                ? JSON.stringify(
                                    pageParam.primary
                                )
                                : undefined,

                        discoveryCursor:
                            pageParam?.discovery
                                ? JSON.stringify(
                                    pageParam.discovery
                                )
                                : undefined,
                    },
                }
            );

            return res.data;
        },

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


    useEffect(() => {
        const current = observerRef.current;

        if (!current) return;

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
                rootMargin: "300px",
            }
        );

        observer.observe(current);

        return () => observer.disconnect();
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
            <div className="mx-auto max-w-7xl">
                <div className="grid grid-cols-12 gap-4">
                    <UserInfo />

                    {/*  main post feed */}
                    <main className="col-span-12 lg:col-span-6">
                        <div className="max-w-2xl mx-auto space-y-4">

                            <CreatePostDummy />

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

                            {/* END */}
                            {!hasNextPage &&
                                posts.length > 0 && (
                                    <div className="text-center py-2 text-slate-400">
                                        No more posts
                                    </div>
                                )}
                        </div>
                    </main>

                    <RecentConnections />
                </div >
            </div >
        </div >
    );
};

export default MainFeed;


