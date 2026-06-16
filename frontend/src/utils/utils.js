import axiosInstance from "./axios";
import { VITE_CLOUDFRONT_URL } from "./constants";

export const uploadToS3 = async (file) => {
    const res = await axiosInstance.post("/upload-url", {
        fileName: file.name,
        contentType: file.type,
        size: file.size,
    });

    const data = res?.data?.data;

    await fetch(data.uploadUrl, {
        method: "PUT",
        headers: {
            "Content-Type": file.type,
        },
        body: file,
    });

    return data.key;
};


export const capitalizeFirstLetter = (str) => {
    if (!str) return "";

    return str.charAt(0).toUpperCase() + str.slice(1);
};

export const getMediaUrl = (path) => {
    if (!path) return "";

    if (
        path.startsWith("blob:") ||
        path.startsWith("http://") ||
        path.startsWith("https://")
    ) {
        return path;
    }

    const cloudFrontUrl =
        VITE_CLOUDFRONT_URL?.replace(/\/$/, "");

    return `${cloudFrontUrl}/${path}`;
};

export const formatPostTime = (date) => {
    const diff = Date.now() - new Date(date).getTime();

    const minute = 60 * 1000;
    const hour = 60 * minute;
    const day = 24 * hour;
    const week = 7 * day;
    const month = 30 * day;
    const year = 365 * day;

    if (diff < minute) return "now";
    if (diff < hour) return `${Math.floor(diff / minute)}m`;
    if (diff < day) return `${Math.floor(diff / hour)}h`;
    if (diff < week) return `${Math.floor(diff / day)}d`;
    if (diff < month) return `${Math.floor(diff / week)}w`;
    if (diff < year) return `${Math.floor(diff / month)}mo`;

    return `${Math.floor(diff / year)}y`;
};

export const formatCount = (count = 0) => {
    if (count < 1000) {
        return count.toString();
    }

    if (count < 1_000_000) {
        const value = count / 1000;

        return value % 1 === 0
            ? `${value}K`
            : `${value.toFixed(1)}K`;
    }

    if (count < 1_000_000_000) {
        const value = count / 1_000_000;

        return value % 1 === 0
            ? `${value}M`
            : `${value.toFixed(1)}M`;
    }

    const value = count / 1_000_000_000;

    return value % 1 === 0
        ? `${value}B`
        : `${value.toFixed(1)}B`;
};


export const getDateLabel = (dateString) => {
    const date = new Date(dateString);

    const today = new Date();
    const yesterday = new Date();

    yesterday.setDate(today.getDate() - 1);

    const isSameDay = (d1, d2) =>
        d1.getDate() === d2.getDate() &&
        d1.getMonth() === d2.getMonth() &&
        d1.getFullYear() === d2.getFullYear();

    if (isSameDay(date, today)) {
        return "Today";
    }

    if (isSameDay(date, yesterday)) {
        return "Yesterday";
    }

    return date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year:
            date.getFullYear() !== today.getFullYear()
                ? "numeric"
                : undefined,
    });
};