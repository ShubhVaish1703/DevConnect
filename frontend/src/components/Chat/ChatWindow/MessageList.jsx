import { useEffect, useState, useMemo, useRef, useCallback } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";

import MessageBubble from "./MessageBubble";
import axiosInstance from "../../../utils/axios";
import MessageListSkeleton from "./MessageListSkeleton";
import DateDivider from "./DateDivider";
import { getDateLabel } from "../../../utils/utils";
import { socket } from "../../../utils/socket";

const PAGE_SIZE = 20;

const MessageList = ({ chatId, scrollToBottomTrigger, setScrollToBottomTrigger }) => {
    const scrollRef = useRef(null);
    const previousHeightRef = useRef(0);
    const loadingMoreRef = useRef(false);
    const initializedRef = useRef(null);

    // Socket-received messages stored in state so React re-renders on arrival.
    // Reset to [] whenever chatId changes (see effect below).
    const [socketMessages, setSocketMessages] = useState([]);

    // RESET SOCKET BUFFER ON CHAT CHANGE
    useEffect(() => {
        setSocketMessages([]);
        initializedRef.current = null;      // allow initial-scroll to re-run
        previousHeightRef.current = 0;
        loadingMoreRef.current = false;
    }, [chatId]);

    // INFINITE QUERY
    const {
        data,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
        isLoading,
    } = useInfiniteQuery({
        queryKey: ["messages", chatId],
        enabled: !!chatId,
        initialPageParam: null,
        staleTime: 0,

        queryFn: async ({ pageParam }) => {
            const res = await axiosInstance.get(`/chat/${chatId}/messages`, {
                params: { cursor: pageParam, limit: PAGE_SIZE },
            });
            return res.data.data;
        },

        getNextPageParam: (lastPage) =>
            lastPage.hasMore ? lastPage.nextCursor : undefined,
    });

    // FLATTEN PAGINATED PAGES  (oldest → newest)
    const paginatedMessages = useMemo(() => {
        const pages = data?.pages ?? [];
        return [...pages].reverse().flatMap((p) => p.messages || []);
    }, [data]);

    // MERGE PAGINATED + SOCKET  (deduplicate, then sort)
    const messages = useMemo(() => {
        const paginatedIds = new Set(paginatedMessages.map((m) => String(m._id)));
        const extra = socketMessages.filter((m) => !paginatedIds.has(String(m._id)));
        return [...paginatedMessages, ...extra].sort(
            (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
        );
    }, [paginatedMessages, socketMessages]);

    // SOCKET: RECEIVE MESSAGE
    const handleReceiveMessage = useCallback(
        ({ chatId: incomingChatId, message }) => {
            if (incomingChatId !== chatId) return;

            setSocketMessages((prev) => {
                // Guard against duplicates (e.g. reconnect replays)
                if (prev.some((m) => String(m._id) === String(message._id))) {
                    return prev;
                }
                return [...prev, message];
            });

            // Scroll to bottom when a new message arrives
            setScrollToBottomTrigger((prev) => prev + 1);
        },
        [chatId, setScrollToBottomTrigger]
    );

    useEffect(() => {
        if (!chatId) return;
        socket.on("receive_message", handleReceiveMessage);
        return () => socket.off("receive_message", handleReceiveMessage);
    }, [chatId, handleReceiveMessage]);

    // AUTO SCROLL (triggered by parent for sent messages, or by socket above)
    useEffect(() => {
        if (!scrollRef.current || scrollToBottomTrigger === 0) return;
        scrollRef.current.scrollTo({
            top: scrollRef.current.scrollHeight,
            behavior: "smooth",
        });
    }, [scrollToBottomTrigger]);

    // INITIAL SCROLL TO BOTTOM (once per chatId, after first paint)
    useEffect(() => {
        if (!scrollRef.current) return;
        if (!messages.length) return;
        if (initializedRef.current === chatId) return;

        requestAnimationFrame(() => {
            if (scrollRef.current) {
                scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
            }
        });
        initializedRef.current = chatId;
    }, [chatId, messages]);

    // INFINITE SCROLL — load older messages when near top
    const handleScroll = useCallback(() => {
        const el = scrollRef.current;
        if (!el) return;

        if (
            el.scrollTop < 50 &&
            hasNextPage &&
            !isFetchingNextPage &&
            !loadingMoreRef.current
        ) {
            loadingMoreRef.current = true;
            previousHeightRef.current = el.scrollHeight;   // snapshot BEFORE fetch
            fetchNextPage();
        }
    }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

    // RESTORE SCROLL POSITION after older messages paint
    useEffect(() => {
        const el = scrollRef.current;
        if (!el || !previousHeightRef.current) return;

        requestAnimationFrame(() => {
            if (!el) return;
            const diff = el.scrollHeight - previousHeightRef.current;
            el.scrollTop += diff;
            previousHeightRef.current = 0;
            loadingMoreRef.current = false;
        });
    }, [messages]);

    // RENDER
    if (isLoading) return <MessageListSkeleton />;

    if (messages.length === 0) {
        return (
            <div className="flex-1 flex items-center justify-center">
                <div className="text-center">
                    <h3 className="text-base font-medium text-slate-300">
                        No messages yet
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                        Say hello 👋 and start the conversation.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div
            ref={scrollRef}
            onScroll={handleScroll}
            className="flex-1 overflow-y-auto px-4 py-4 custom-scrollbar"
        >
            {isFetchingNextPage && (
                <div className="text-center text-xs text-slate-500 py-2">
                    Loading older messages...
                </div>
            )}

            <div className="space-y-2">
                {messages.map((msg, i) => {
                    const prev = messages[i - 1];
                    const currDate = getDateLabel(msg.createdAt);
                    const prevDate = prev ? getDateLabel(prev.createdAt) : null;

                    return (
                        <div key={msg._id}>
                            {currDate !== prevDate && (
                                <DateDivider label={currDate} />
                            )}
                            <MessageBubble message={msg} />
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default MessageList;