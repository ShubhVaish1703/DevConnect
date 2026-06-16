import { useNavigate } from "react-router-dom";
import { getMediaUrl } from "../../utils/utils";

const SearchResultCard = ({ user }) => {
  const navigate = useNavigate();

  return (
    <div
      onClick={() => navigate(`/profile/${user.slug}`)}
      className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-800 bg-slate-900 p-3 transition hover:border-indigo-500/60 hover:bg-slate-800"
    >
      <img
        src={getMediaUrl(user.photoUrl)}
        alt={user.firstName}
        className="h-12 w-12 rounded-full object-cover"
      />

      <div className="flex flex-col">
        <h2 className="text-sm font-semibold text-white">
          {user.fullName}
        </h2>

        <p className="mt-1 line-clamp-2 text-xs text-slate-400">
          {user.headline || "Developer on DevConnect"}
        </p>
      </div>
    </div>
  );
};

export default SearchResultCard;
