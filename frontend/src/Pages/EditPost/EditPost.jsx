import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axiosInstance from "../../utils/axios";
import toast from "react-hot-toast";
import PostEditor from "../../components/PostEditor/PostEditor";
import { LoaderCircle } from "lucide-react";

const EditPost = () => {
    const { postId } = useParams();
    const navigate = useNavigate();

    const [post, setPost] =
        useState(null);

    useEffect(() => {
        const fetchPost = async () => {
            try {
                const res =
                    await axiosInstance.get(
                        `/posts/get-my-post/${postId}`
                    );

                setPost(
                    res.data.data
                );
            } catch (err) {
                toast.error(
                    err?.response?.data
                        ?.message
                );

                navigate(
                    "/post/my-posts"
                );
            }
        };

        fetchPost();
    }, [postId]);

    if (!post) {
        return (
            <div className="flex h-[90vh] items-center justify-center gap-2">
                <LoaderCircle className="animate-spin w-4 h-4" />
                Loading...
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-950 px-6 py-10 text-white">
            <PostEditor
                mode="edit"
                postId={postId}
                initialDescription={
                    post.description
                }
                initialImages={
                    post.images || []
                }
                onSuccess={() =>
                    navigate(
                        "/post/my-posts"
                    )
                }
            />
        </div>
    );
};

export default EditPost;