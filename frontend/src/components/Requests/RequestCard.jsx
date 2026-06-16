import { useNavigate } from "react-router-dom";
import { capitalizeFirstLetter, getMediaUrl } from "../../utils/utils";

const RequestCard = ({ request, handleReview }) => {
  const navigate = useNavigate();

  const sender = request.fromUserId;

  return (
    <div
      onClick={() => navigate(`/profile/${sender.slug}`)}
      className="flex cursor-pointer md:items-center md:justify-between rounded-2xl border border-slate-800 bg-slate-900 p-2 md:p-4 transition hover:border-indigo-500/60 hover:bg-slate-800 flex-col md:flex-row max-md:gap-2"
    >
      <div className="flex items-center gap-4">
        <img
          src={
            sender?.photoUrl
              ? getMediaUrl(sender.photoUrl)
              : "https://img.daisyui.com/images/stock/photo-1534528741775-53994a69daeb.webp"
          }
          alt={sender?.firstName}
          className="h-14 w-14 rounded-full object-cover"
        />

        <div>
          <h2 className="text-sm font-semibold">
            {capitalizeFirstLetter(sender?.fullName)}
          </h2>

          <p className="mt-1 line-clamp-2 text-xs text-slate-400">
            {sender?.about || "Developer on DevConnect"}
          </p>
        </div>
      </div>

      <div className="flex gap-2 max-md:justify-end">
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleReview("accepted", request._id);
          }}
          className="rounded-lg bg-indigo-600 px-3 py-1.5 md:px-4 md:py-2 text-sm font-medium hover:bg-indigo-500"
        >
          Accept
        </button>

        <button
          onClick={(e) => {
            e.stopPropagation();
            handleReview("rejected", request._id);
          }}
          className="rounded-lg border border-slate-700 px-3 py-1.5 md:px-4 md:py-2 text-sm font-medium text-slate-300 hover:bg-slate-800"
        >
          Reject
        </button>
      </div>
    </div>
  );
};

export default RequestCard;
