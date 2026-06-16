import { Link } from "react-router-dom";
import { getMediaUrl } from "../../utils/utils";

const MoreProfilesSidebar = ({ profiles }) => {
    return (
        <div className="sticky top-24 bg-slate-900 border border-slate-800 rounded-2xl p-4">
            <h2 className="font-semibold mb-4">
                More profiles for you
            </h2>

            {profiles.length === 0 ? (
                <p className="text-sm text-slate-400">
                    No suggestions available
                </p>
            ) : (
                <div className="space-y-3">
                    {profiles.map((u) => (
                        <Link
                            to={`/profile/${u.slug}`}
                            key={u._id}
                            className="flex items-center gap-3 hover:bg-slate-800 p-2 rounded-lg"
                        >
                            <img
                                src={getMediaUrl(
                                    u.photoUrl
                                )}
                                className="w-10 h-10 rounded-full object-cover"
                            />

                            <div className="flex-1">
                                <p className="text-sm font-medium">
                                    {u.fullName}
                                </p>
                                <p className="text-xs text-slate-400">
                                    {u.headline}
                                </p>
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
};

export default MoreProfilesSidebar;