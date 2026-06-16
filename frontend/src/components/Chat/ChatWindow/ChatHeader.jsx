import { Link } from "react-router-dom";
import { getMediaUrl } from "../../../utils/utils";

const ChatHeader = ({ user }) => {
    if (!user) {
        return (
            <div className="h-14 border-b border-slate-800 flex items-center">
                <div className="animate-pulse flex items-center gap-3 py-3 px-4">
                    <div className="w-10 h-10 rounded-full bg-slate-800" />

                    <div>
                        <div className="h-3 w-32 bg-slate-800 rounded mb-2" />
                        <div className="h-2 w-20 bg-slate-800 rounded" />
                    </div>
                </div>
            </div>
        );
    }

    return (
        <Link to={`/profile/${user?.slug}`}>
            <div className="h-14 border-b border-slate-800 px-4 py-3 flex items-center gap-3">
                <img
                    src={getMediaUrl(user?.photoUrl)}
                    alt={user?.fullName}
                    className="w-10 h-10 rounded-full object-cover"
                />

                <div>
                    <h2 className="text-sm font-semibold">
                        {user?.fullName}
                    </h2>

                    <p className="text-xs text-slate-500 font-medium line-clamp-1  mt-1/2">
                        {user?.headline}
                    </p>
                </div>
            </div>
        </Link>
    );
};

export default ChatHeader;