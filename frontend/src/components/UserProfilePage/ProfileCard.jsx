import { useState } from "react";
import toast from "react-hot-toast";
import axiosInstance from "../../utils/axios";
import { getMediaUrl } from "../../utils/utils";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";

const ProfileCard = ({ user, requestId, connectionStatus: initialStatus }) => {
    const [connectionStatus, setConnectionStatus] = useState(initialStatus);
    const queryClient = useQueryClient();
    const [loading, setLoading] = useState(false);
    const [showFullAbout, setShowFullAbout] = useState(false);
    const navigate = useNavigate();

    const handleConnect = async () => {
        try {
            setLoading(true);

            await axiosInstance.post(
                `/request/send/${user._id}`
            );

            setConnectionStatus("pending_sent");
            toast.success("Request sent");
        } catch {
            toast.error("Failed");
        } finally {
            setLoading(false);
        }
    };

    const handleAccept = async () => {
        try {
            setLoading(true);

            await axiosInstance.patch(
                `/request/review/accepted/${requestId}`
            );

            setConnectionStatus("connected");
            toast.success("Connected");
        } catch {
            toast.error("Failed");
        } finally {
            setLoading(false);
        }
    };

    const handleReject = async () => {
        try {
            setLoading(true);

            await axiosInstance.patch(
                `/request/review/rejected/${requestId}`
            );

            setConnectionStatus("can_send_request");
            toast.success("Rejected");
        } catch {
            toast.error("Failed");
        } finally {
            setLoading(false);
        }
    };

    const handleRemoveConnection = async () => {
        try {
            setLoading(true);

            await axiosInstance.patch(
                `/request/remove-connection/${user._id}`
            );

            setConnectionStatus("can_send_request");
            toast.success("Connection Removed");
        } catch {
            toast.error("Failed");
        } finally {
            setLoading(false);
        }
    };

    const handleChatRedirect = async () => {
        try {
            setLoading(true);
            const res = await axiosInstance.post('/chat/create', {
                targetUserId: user._id,
            });
            await queryClient.invalidateQueries({
                queryKey: ["chats"],
            });
            const id = res.data.data;
            navigate(`/chats/${id}`);
        } catch {
            toast.error("Failed");
        } finally {
            setLoading(false);
        }
    }

    const aboutText = user.about || "No bio available";
    const isLongAbout = aboutText.length > 180;

    const displayedAbout =
        showFullAbout || !isLongAbout
            ? aboutText
            : aboutText.slice(0, 180) + "...";

    return (
        <div className="space-y-4">

            {/* BOX 1 - PROFILE HEADER*/}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">

                {/* Header */}
                <div className="h-36 bg-linear-to-r from-indigo-600 to-purple-700" />

                {/* CONTENT */}
                <div className="px-3 md:px-6 pb-6">

                    {/* PROFILE IMAGE CENTERED */}
                    <div className="-mt-16 flex flex-col items-start">

                        <img
                            src={getMediaUrl(user.photoUrl)}
                            className="h-32 w-32 rounded-full border-4 border-slate-900 object-cover shadow-lg"
                        />

                        <h1 className="text-2xl font-semibold text-slate-100 mt-3">
                            {user.fullName}
                        </h1>

                        <p className="text-slate-200 text-sm mt-1">
                            {user.headline ||
                                "Full Stack Developer"}
                        </p>

                        {/* BUTTONS */}
                        <div className="mt-4 flex justify-between w-full gap-2">
                            <div className="flex gap-3">
                                {connectionStatus ===
                                    "can_send_request" && (
                                        <button
                                            onClick={handleConnect}
                                            disabled={loading}
                                            className="btn btn-primary btn-sm"
                                        >
                                            Connect
                                        </button>
                                    )}

                                {connectionStatus ===
                                    "pending_sent" && (
                                        <button className="btn btn-outline btn-sm">
                                            Request Sent
                                        </button>
                                    )}

                                {connectionStatus ===
                                    "pending_received" && (
                                        <button
                                            onClick={handleAccept}
                                            disabled={loading}
                                            className="btn btn-primary btn-sm"
                                        >
                                            Accept
                                        </button>
                                    )}

                                {connectionStatus ===
                                    "pending_received" && (
                                        <button
                                            onClick={handleReject}
                                            disabled={loading}
                                            className="btn btn-error btn-soft btn-sm"
                                        >
                                            Reject
                                        </button>
                                    )}

                                {connectionStatus ===
                                    "connected" && (
                                        <button className="btn btn-success btn-sm">
                                            Connected
                                        </button>
                                    )}

                                {connectionStatus ===
                                    "connected" && (
                                        <button
                                            onClick={handleRemoveConnection}
                                            disabled={loading}
                                            className="btn btn-outline btn-sm">
                                            Remove Connection
                                        </button>
                                    )}
                            </div>

                            <div className="flex justify-end">
                                {connectionStatus ===
                                    "connected" && (
                                        <button
                                            onClick={handleChatRedirect}
                                            disabled={loading}
                                            className="btn btn-primary btn-sm">
                                            Message
                                        </button>
                                    )}
                            </div>
                        </div>

                    </div>
                </div>
            </div>

            {/*  BOX 2 - ABOUT + SKILLS*/}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3 md:p-6">

                {/* ABOUT */}
                <div>
                    <h2 className="font-semibold mb-2">
                        About
                    </h2>

                    <p className="text-slate-400 text-sm leading-relaxed">
                        {displayedAbout}
                    </p>

                    {isLongAbout && (
                        <button
                            onClick={() =>
                                setShowFullAbout(
                                    (prev) => !prev
                                )
                            }
                            className="text-indigo-400 text-xs mt-2 hover:underline cursor-pointer"
                        >
                            {showFullAbout
                                ? "Show less"
                                : "More..."}
                        </button>
                    )}
                </div>

                {/* SKILLS */}
                <div className="mt-6">
                    <h2 className="font-semibold mb-2">
                        Skills
                    </h2>

                    <div className="flex flex-wrap gap-2">
                        {user.skills?.map((s) => (
                            <span
                                key={s}
                                className="px-3 py-1 text-xs rounded-full bg-slate-800"
                            >
                                {s}
                            </span>
                        ))}
                    </div>
                </div>
            </div>
        </div >
    );
};

export default ProfileCard;