import { useNavigate } from "react-router-dom";

const MobileProfileDropdown = ({ onLogout, onClose }) => {
  const navigate = useNavigate();

  return (
    <div className="absolute right-0 top-15 z-100 w-48 rounded-xl border border-slate-700 bg-slate-900 p-2 shadow-2xl">
      <button
        onClick={() => {
          onClose();
          navigate("/profile");
        }}
        className="block w-full rounded-lg px-4 py-2 text-left text-sm text-slate-200 hover:bg-slate-800 hover:text-indigo-400"
      >
        My Profile
      </button>

      <button
        onClick={() => {
          onClose();
          navigate("/post/my-posts");
        }}
        className="block w-full rounded-lg px-4 py-2 text-left text-sm text-slate-200 hover:bg-slate-800 hover:text-indigo-400"
      >
        My Posts
      </button>

      <button
        onClick={onLogout}
        className="block w-full rounded-lg px-4 py-2 text-left text-sm text-red-400 hover:bg-red-500/10"
      >
        Logout
      </button>
    </div>
  );
};

export default MobileProfileDropdown;
