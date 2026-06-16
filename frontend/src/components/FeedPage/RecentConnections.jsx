import { useQuery } from "@tanstack/react-query";
import axiosInstance from "../../utils/axios";
import { Link } from "react-router-dom";
import { getMediaUrl } from "../../utils/utils";
import { LoaderCircle } from "lucide-react";

const RecentConnections = () => {
    const { data, isLoading } = useQuery({
        queryKey: ["recent-connections"],
        queryFn: async () => {
            const res = await axiosInstance.get(
                "/user/connections?limit=5"
            );
            return res.data.data;
        },
    });

    return (
        <div className="col-span-3 hidden lg:block">
            <div className="rounded-2xl border border-slate-800 bg-linear-to-b from-slate-900 to-slate-950 p-5 shadow-xl">
                <h2 className="text-sm font-semibold text-white mb-4">
                    Recent connections
                </h2>

                {isLoading && (
                    <p className="text-xs text-slate-500 flex items-center gap-1 ">
                        <LoaderCircle className="animate-spin w-4 h-4" />
                        Loading...
                    </p>
                )}

                <div className="space-y-2">
                    {data?.length === 0 && (
                        <p className="text-xs text-slate-500">
                            No connections yet
                        </p>
                    )}

                    {data?.map((user) => (
                        <Card
                            key={user._id}
                            user={user}
                        />
                    ))}
                </div>
                <div className="mt-5 text-xs text-indigo-400 hover:text-indigo-300 text-center">
                    <Link
                        to="/connections"
                    >
                        Show all connections →
                    </Link>
                </div>
            </div>
        </div >
    );
};

const Card = ({ user }) => {
    return (
        <Link
            to={`/profile/${user.slug}`}
            className="flex items-center gap-3 hover:bg-slate-800 p-2 rounded-lg transition"
        >
            <img
                src={getMediaUrl(
                    user.photoUrl
                )}
                className="h-10 w-10 rounded-full object-cover"
            />

            <div>
                <p className="text-sm text-white font-medium">
                    {user.fullName}
                </p>
                <p className="text-xs text-slate-400 line-clamp-2">
                    {user.headline ||
                        "Connection"}
                </p>
            </div>
        </Link>
    )
}

export default RecentConnections;