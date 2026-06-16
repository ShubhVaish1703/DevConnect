import { X } from "lucide-react";
import { getMediaUrl } from "../../utils/utils";

const ImageGrid = ({
    existingImages = [],
    previewImages = [],
    removeExistingImage,
    removeNewImage,
}) => {
    if (
        existingImages.length === 0 &&
        previewImages.length === 0
    ) {
        return null;
    }

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 mt-5">

            {existingImages.map((img, idx) => (
                <div
                    key={`existing-${idx}`}
                    className="relative aspect-square border border-slate-700 rounded-lg overflow-hidden"
                >
                    <img
                        src={getMediaUrl(img)}
                        className="w-full h-full object-cover"
                    />

                    <button
                        onClick={() =>
                            removeExistingImage(
                                idx
                            )
                        }
                        className="absolute top-2 right-2 bg-red-600 text-white rounded px-2 py-1 text-xs cursor-pointer"
                    >
                        <X size={12} />
                    </button>
                </div>
            ))}

            {previewImages.map((img, idx) => (
                <div
                    key={`new-${idx}`}
                    className="relative aspect-square border border-slate-700 rounded-lg overflow-hidden"
                >
                    <img
                        src={img.url}
                        className="w-full h-full object-cover"
                    />

                    <button
                        onClick={() =>
                            removeNewImage(idx)
                        }
                        className="absolute top-2 right-2 bg-red-600 text-white rounded px-2 py-1 text-xs"
                    >
                        <X size={12} />
                    </button>
                </div>
            ))}
        </div>
    );
};

export default ImageGrid;