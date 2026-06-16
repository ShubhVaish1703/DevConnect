import { Camera } from "lucide-react";

const ImageUploader = ({
    handleImageChange,
}) => {
    return (
        <label className="cursor-pointer flex items-center gap-2 text-sm text-slate-300">
            <Camera size={18} />
            Add Images

            <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageChange}
                className="hidden"
            />
        </label>
    );
};

export default ImageUploader;