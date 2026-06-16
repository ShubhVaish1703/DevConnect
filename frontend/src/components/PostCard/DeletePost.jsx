import {
    AlertTriangle,
    LoaderCircle,
    Trash,
} from "lucide-react";
import toast from "react-hot-toast";
import {
    useMutation,
    useQueryClient,
} from "@tanstack/react-query";
import axiosInstance from "../../utils/axios";

const DeletePost = ({
    postId,
    isOpen,
    onClose,
}) => {
    const queryClient = useQueryClient();

    const removePostFromInfiniteCache = (
        queryKey,
        postId
    ) => {
        queryClient.setQueryData(
            queryKey,
            (old) => {
                if (!old) return old;

                return {
                    ...old,
                    pages: old.pages.map(
                        (page) => ({
                            ...page,
                            data: page.data.filter(
                                (post) =>
                                    post._id !== postId
                            ),
                        })
                    ),
                };
            }
        );
    };

    const deleteMutation = useMutation({
        mutationFn: async () => {
            return axiosInstance.delete(
                `/posts/delete/${postId}`
            );
        },

        onMutate: async () => {
            await Promise.all([
                queryClient.cancelQueries({
                    queryKey: ["feed"],
                }),
                queryClient.cancelQueries({
                    queryKey: ["my-posts"],
                }),
            ]);

            const previousFeed =
                queryClient.getQueryData([
                    "feed",
                ]);

            const previousMyPosts =
                queryClient.getQueryData([
                    "my-posts",
                ]);

            removePostFromInfiniteCache(
                ["feed"],
                postId
            );

            removePostFromInfiniteCache(
                ["my-posts"],
                postId
            );

            onClose();

            return {
                previousFeed,
                previousMyPosts,
            };
        },

        onError: (
            err,
            _variables,
            context
        ) => {
            if (context?.previousFeed) {
                queryClient.setQueryData(
                    ["feed"],
                    context.previousFeed
                );
            }

            if (context?.previousMyPosts) {
                queryClient.setQueryData(
                    ["my-posts"],
                    context.previousMyPosts
                );
            }

            toast.error(
                err?.response?.data?.message ||
                "Failed to delete post"
            );
        },

        onSuccess: (res) => {
            toast.success(
                res?.data?.message ||
                "Post deleted successfully"
            );
        },

        onSettled: () => {
            queryClient.invalidateQueries({
                queryKey: ["feed"],
            });

            queryClient.invalidateQueries({
                queryKey: ["my-posts"],
            });
        },
    });

    if (!isOpen) return null;

    return (
        <dialog className="modal modal-open">
            <div className="modal-box max-w-md bg-slate-900 border border-slate-800">

                <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 rounded-full bg-red-500/10">
                        <AlertTriangle
                            size={22}
                            className="text-red-500"
                        />
                    </div>

                    <div>
                        <h3 className="font-semibold text-lg">
                            Delete Post
                        </h3>

                        <p className="text-xs text-slate-400">
                            This action cannot be undone.
                        </p>
                    </div>
                </div>

                <p className="text-sm text-slate-300">
                    Are you sure you want to delete this
                    post?
                    <br />
                    <br />
                    All likes, comments and engagement
                    associated with this post will no
                    longer be visible.
                </p>

                <div className="flex justify-end gap-3 mt-6">
                    <button
                        disabled={
                            deleteMutation.isPending
                        }
                        onClick={onClose}
                        className="btn btn-ghost btn-sm"
                    >
                        Cancel
                    </button>

                    <button
                        disabled={
                            deleteMutation.isPending
                        }
                        onClick={() =>
                            deleteMutation.mutate()
                        }
                        className="btn btn-error btn-sm"
                    >
                        {deleteMutation.isPending ? (
                            <>
                                <LoaderCircle
                                    size={14}
                                    className="animate-spin"
                                />
                                Deleting...
                            </>
                        ) : (
                            <>
                                <Trash size={14} />
                                Delete
                            </>
                        )}
                    </button>
                </div>
            </div>

            <div
                className="modal-backdrop"
                onClick={() => {
                    if (
                        !deleteMutation.isPending
                    ) {
                        onClose();
                    }
                }}
            />
        </dialog>
    );
};

export default DeletePost;