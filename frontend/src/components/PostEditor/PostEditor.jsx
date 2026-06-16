import { useState } from "react";
import toast from "react-hot-toast";
import {
    useMutation,
    useQueryClient,
} from "@tanstack/react-query";
import axiosInstance from "../../utils/axios";
import { uploadToS3 } from "../../utils/utils";

import ImageGrid from "./ImageGrid";
import ImageUploader from "./ImageUploader";
import { useNavigate } from "react-router-dom";

const PostEditor = ({
    mode = "create",
    postId = null,
    initialDescription = "",
    initialImages = [],
    onSuccess,
}) => {
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    const [description, setDescription] = useState(initialDescription);
    const [existingImages, setExistingImages] = useState(initialImages);
    const [newImages, setNewImages] = useState([]);
    const [previewImages, setPreviewImages] = useState([]);

    const handleImageChange = (e) => {
        const files = Array.from(
            e.target.files || []
        );

        const totalImages =
            existingImages.length +
            newImages.length +
            files.length;

        if (totalImages > 10) {
            return toast.error(
                "Maximum 10 images allowed"
            );
        }

        const previews = files.map(
            (file) => ({
                file,
                url: URL.createObjectURL(
                    file
                ),
            })
        );

        setNewImages((prev) => [
            ...prev,
            ...files,
        ]);

        setPreviewImages((prev) => [
            ...prev,
            ...previews,
        ]);
    };

    const removeExistingImage = (
        index
    ) => {
        setExistingImages((prev) =>
            prev.filter(
                (_, i) => i !== index
            )
        );
    };

    const removeNewImage = (index) => {
        URL.revokeObjectURL(
            previewImages[index].url
        );

        setNewImages((prev) =>
            prev.filter(
                (_, i) => i !== index
            )
        );

        setPreviewImages((prev) =>
            prev.filter(
                (_, i) => i !== index
            )
        );
    };

    const mutation = useMutation({
        mutationFn: async () => {
            const hasText =
                description.trim().length > 0;

            const hasImages =
                existingImages.length > 0 ||
                newImages.length > 0;

            if (
                !hasText &&
                !hasImages
            ) {
                throw new Error(
                    "Add something to your post"
                );
            }

            let uploadedImages = [];

            if (newImages.length) {
                uploadedImages =
                    await Promise.all(
                        newImages.map(
                            uploadToS3
                        )
                    );
            }

            const payload = {
                description:
                    description.trim(),

                images: [
                    ...existingImages,
                    ...uploadedImages,
                ],
            };

            if (mode === "create") {
                return axiosInstance.post(
                    "/posts/create",
                    payload
                );
            }

            return axiosInstance.patch(
                `/posts/update/${postId}`,
                payload
            );
        },

        onSuccess: (res) => {
            toast.success(
                res?.data?.message ||
                (mode === "create"
                    ? "Post created"
                    : "Post updated")
            );

            if (mode === "edit") {
                queryClient.invalidateQueries(
                    {
                        queryKey: ["feed",],
                    }
                );

                queryClient.invalidateQueries(
                    {
                        queryKey: ["my-posts",],
                    }
                );
            }
            navigate('/post/my-posts')
            onSuccess?.();
        },

        onError: (err) => {
            toast.error(
                err?.message ||
                err?.response?.data
                    ?.message
            );
        },
    });

    return (
        <div className="mx-auto max-w-2xl rounded-2xl border border-slate-800 bg-slate-900 p-3  md:p-8 shadow-xl">

            <h1 className="text-lg md:text-xl font-semibold mb-6">
                {mode === "create"
                    ? "Create Post"
                    : "Edit Post"}
            </h1>

            <textarea
                rows={4}
                value={description}
                onChange={(e) =>
                    setDescription(
                        e.target.value
                    )
                }
                placeholder="What do you want to talk about?"
                className="w-full resize-none rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-indigo-500 text-sm"
            />

            <ImageGrid
                existingImages={
                    existingImages
                }
                previewImages={
                    previewImages
                }
                removeExistingImage={
                    removeExistingImage
                }
                removeNewImage={
                    removeNewImage
                }
            />

            <div className="flex items-center justify-between mt-6">

                <ImageUploader
                    handleImageChange={
                        handleImageChange
                    }
                />

                <button
                    onClick={() =>
                        mutation.mutate()
                    }
                    disabled={
                        mutation.isPending
                    }
                    className="bg-indigo-600 hover:bg-indigo-500 px-3 py-1.5 md:px-5 md:py-2 rounded-lg text-sm font-medium cursor-pointer"
                >
                    {mutation.isPending
                        ? mode === "create"
                            ? "Posting..."
                            : "Updating..."
                        : mode === "create"
                            ? "Create Post"
                            : "Update Post"}
                </button>
            </div>
        </div>
    );
};

export default PostEditor;