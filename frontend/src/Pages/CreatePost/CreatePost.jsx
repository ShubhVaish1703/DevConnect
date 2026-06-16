import PostEditor from "../../components/PostEditor/PostEditor";

const CreatePost = () => {
    return (
        <div className="min-h-screen bg-slate-950 px-3 md:px-6 py-5 md:py-10 text-white">
            <PostEditor mode="create" />
        </div>
    );
};

export default CreatePost;