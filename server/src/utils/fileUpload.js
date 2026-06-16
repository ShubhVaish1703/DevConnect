const { v4: uuid } = require("uuid");
const path = require("path");

const IMAGE_EXTENSIONS = [
    ".jpg",
    ".jpeg",
    ".png",
    ".webp",
];

const VIDEO_EXTENSIONS = [
    ".mp4",
    ".webm",
    ".mov",
];

const ALLOWED_IMAGE_TYPES = [
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp",
];

const ALLOWED_VIDEO_TYPES = [
    "video/mp4",
    "video/webm",
    "video/quicktime",
];

const MAX_IMAGE_SIZE = 20 * 1024 * 1024;
const MAX_VIDEO_SIZE = 100 * 1024 * 1024;

function validateFile({
    fileName,
    contentType,
    size,
}) {
    const isImage =
        ALLOWED_IMAGE_TYPES.includes(contentType);

    const isVideo =
        ALLOWED_VIDEO_TYPES.includes(contentType);

    if (!isImage && !isVideo) {
        throw new Error(
            "Only images and videos are allowed"
        );
    }

    if (!Number.isFinite(size) || size <= 0) {
        throw new Error("Invalid file size");
    }

    const extension = path
        .extname(fileName)
        .toLowerCase();

    if (!extension) {
        throw new Error("File extension is required");
    }

    if (
        isImage &&
        !IMAGE_EXTENSIONS.includes(extension)
    ) {
        throw new Error(
            "Invalid image extension"
        );
    }

    if (
        isVideo &&
        !VIDEO_EXTENSIONS.includes(extension)
    ) {
        throw new Error(
            "Invalid video extension"
        );
    }

    if (
        isImage &&
        size > MAX_IMAGE_SIZE
    ) {
        throw new Error(
            "Image size cannot exceed 20 MB"
        );
    }

    if (
        isVideo &&
        size > MAX_VIDEO_SIZE
    ) {
        throw new Error(
            "Video size cannot exceed 100 MB"
        );
    }

    return {
        type: isImage ? "image" : "video",
    };
}
function generateFileKey({
    originalFileName,
    type,
    userId,
}) {
    const extension = path
        .extname(originalFileName)
        .toLowerCase();

    return `uploads/users/${userId}/${type}s/${uuid()}${extension}`;
}

module.exports = {
    validateFile,
    generateFileKey,
};