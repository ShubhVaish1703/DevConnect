import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { capitalizeFirstLetter, getMediaUrl } from "../../utils/utils";

const UserInfo = () => {
    const { user } = useSelector((state) => state.user);

    if (!user) return null;

    return (
        <div className="col-span-3 hidden lg:block">
            <div className="rounded-2xl border border-slate-800 bg-linear-to-b from-slate-900 to-slate-950 p-5 text-center shadow-xl">

                {/* Profile Image */}
                <div className="relative">
                    <img
                        src={getMediaUrl(user.photoUrl)}
                        alt="profile"
                        className="mx-auto h-24 w-24 rounded-full object-cover ring-2 ring-indigo-500"
                    />
                </div>

                {/* Name */}
                <h2 className="mt-4 text-lg font-semibold text-white">
                    {capitalizeFirstLetter(user.fullName)}
                </h2>

                {/* Headline */}
                <div className="mt-1 flex items-center justify-center gap-1 text-xs text-slate-400">
                    <span>{user.headline || "Full Stack Developer"}</span>
                </div>

                {/* Bio */}
                <p className="mt-4 text-sm leading-6 whitespace-pre-wrap wrap-break-word text-slate-400 line-clamp-3">
                    {user?.about}
                </p>

                {/* Profile Link */}
                <Link
                    to="/profile"
                    className="mt-5 inline-block text-xs text-indigo-400 hover:text-indigo-300"
                >
                    View full profile →
                </Link>
            </div>
        </div>
    );
};

export default UserInfo; 