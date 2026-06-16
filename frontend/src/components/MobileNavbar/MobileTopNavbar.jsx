import { Search } from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";

import axiosInstance from "../../utils/axios";
import { removeUser } from "../../utils/slices/userSlice";
import MobileProfileDropdown from "./MobileProfileDropdown";
import { getMediaUrl } from "../../utils/utils";
import { useQueryClient } from "@tanstack/react-query";
import { disconnectSocket } from "../../utils/socket";

const MobileTopNavbar = ({ showNav }) => {
  const { user } = useSelector((state) => state.user);

  const [searchParams] = useSearchParams();
  const query = searchParams.get("query") || "";

  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [searchText, setSearchText] = useState(query);
  const [showDropdown, setShowDropdown] = useState(false);

  const timeoutRef = useRef();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!showNav) {
      setShowDropdown(false);
    }
  }, [showNav])

  // Keep input synced with URL
  useEffect(() => {
    setSearchText(query);
  }, [query]);

  // Cleanup debounce timer
  useEffect(() => {
    return () => {
      clearTimeout(timeoutRef.current);
    };
  }, []);

  const handleSearchChange = (e) => {
    const value = e.target.value;

    setSearchText(value);

    clearTimeout(timeoutRef.current);

    timeoutRef.current = setTimeout(() => {
      const trimmedValue = value.trim();

      if (!trimmedValue) return;

      navigate(
        `/search?query=${encodeURIComponent(trimmedValue)}&page=1`
      );
    }, 500);
  };

  const handleLogoClick = () => {
    clearTimeout(timeoutRef.current);
    setSearchText("");
    setShowDropdown(false);
  };

  const handleLogout = async () => {
    try {
      const res = await axiosInstance.post("/logout");
      setSearchText("");
      setShowDropdown(false);

      toast.success(res?.data?.message || "Logged out successfully");
      // Remove all cached queries
      queryClient.clear();
      disconnectSocket();
      dispatch(removeUser());

      navigate("/login");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Logout failed");
    }
  };

  return (
    <div
      className={`fixed left-0 top-0 z-50 flex h-16 w-full items-center gap-3 border-b border-slate-800 bg-slate-900 px-4 text-white transition-transform duration-300 md:hidden ${showNav ? "translate-y-0" : "-translate-y-full"
        }`}
    >
      <Link
        to="/"
        onClick={handleLogoClick}
        className="shrink-0 text-2xl font-bold"
      >
        👨🏻‍💻
      </Link>

      <div className="relative flex-1">
        <Search
          size={16}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
        />

        <input
          type="text"
          value={searchText}
          onChange={handleSearchChange}
          placeholder="Search"
          className="w-full rounded-full border border-slate-700 bg-slate-800 py-2 pl-9 pr-3 text-sm text-white placeholder:text-slate-400 outline-none focus:border-indigo-500"
        />
      </div>

      <div className="relative shrink-0">
        <button
          type="button"
          onClick={() => setShowDropdown((prev) => !prev)}
          className="h-10 w-10 overflow-hidden rounded-full border border-slate-700"
        >
          <img
            src={getMediaUrl(user?.photoUrl)}
            alt="Profile"
            className="h-full w-full object-cover"
          />
        </button>

        {showDropdown && (
          <MobileProfileDropdown
            onLogout={handleLogout}
            onClose={() => setShowDropdown(false)}
          />
        )}
      </div>
    </div>
  );
};

export default MobileTopNavbar;