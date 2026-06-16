import { useNavigate } from "react-router-dom";
import { getMediaUrl } from "../../utils/utils";

const ConnectionCard = ({ user }) => {
  const navigate = useNavigate();

  return (
    <div
      onClick={() => navigate(`/profile/${user.slug}`)}
      className="cursor-pointer rounded-2xl border border-slate-800 bg-slate-900 p-2 md:p-4 transition hover:border-indigo-500/60 hover:bg-slate-800"
    >
      <div className="flex items-center gap-4">
        <img
          src={
            user?.photoUrl
              ? getMediaUrl(user.photoUrl)
              : "https://img.daisyui.com/images/stock/photo-1534528741775-53994a69daeb.webp"
          }
          alt={user?.firstName}
          className="h-14 w-14 rounded-full object-cover"
        />

        <div>
          <h2 className="text-sm font-semibold">
            {user.firstName} {user.lastName}
          </h2>

          <p className="mt-1 line-clamp-2 text-xs text-slate-400">
            {user.about || "Developer on DevConnect"}
          </p>
        </div>
      </div>
    </div>
  );
};

export default ConnectionCard;
