import React, { useState, useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, Link, NavLink, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { removeUser } from "../utils/slices/userSlice";
import axiosInstance from "../utils/axios";
import { Home, MessageCircle, Search } from "lucide-react";
import { getMediaUrl } from "../utils/utils";
import MobileNavbar from "./MobileNavbar/MobileNavbar";
import MobileNavbarWithoutLogin from "./MobileNavbar/MobileNavbarWithoutLogin";
import { useQueryClient } from "@tanstack/react-query";
import { disconnectSocket } from "../utils/socket";

const Navbar = () => {
  const { user } = useSelector((state) => state.user);
  const [searchParams] = useSearchParams();
  const query = searchParams.get("query") || "";

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchText, setSearchText] = useState(query);
  const [searchResults, setSearchResults] = useState([]);
  const [showResults, setShowResults] = useState(false);
  const searchRef = useRef(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    if (query) {
      setSearchText(query);
    } else {
      setSearchText("");
      setSearchResults([]);
      setShowResults(false);
    }
  }, [query]);

  const handleLogout = async () => {
    try {
      const res = await axiosInstance.post("/logout");

      setSearchText("");
      setSearchResults([]);
      setShowResults(false);

      // Remove all cached queries
      queryClient.clear();
      disconnectSocket();
      dispatch(removeUser());

      toast.success(res?.data?.message || "Logged out successfully");
      navigate("/login");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Logout failed!");
    }
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowResults(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);


  const handleSearch = async (e) => {
    const value = e.target.value;
    setSearchText(value);

    if (!value.trim()) {
      setSearchResults([]);
      setShowResults(false);
      return;
    }

    try {
      const res = await axiosInstance.get(
        `/user/search?query=${value}&page=1&limit=5`,
      );

      setSearchResults(res?.data?.data || []);
      setShowResults(true);
    } catch (err) {
      setSearchResults([]);
      setShowResults(false);
    }
  };

  const handleSearchSubmit = (e) => {
    if (e.key === "Enter" && searchText.trim()) {
      navigate(`/search?query=${encodeURIComponent(searchText.trim())}`);
      setShowResults(false);
    }
  };

  return (
    <>
      <div className="hidden md:flex navbar bg-slate-900 border-b border-slate-800 shadow-sm text-white px-6 sticky top-0 z-10">
        {/* Left Logo + Search */}
        <div className="flex items-center gap-5">
          <Link to="/" className="text-2xl font-bold flex items-center">
            <span className="text-indigo-500">👨🏻‍💻 Dev</span>
            <span className="text-white">Connect</span>
          </Link>

          {user && (
            <div ref={searchRef} className="relative ml-4">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={searchText}
                onChange={handleSearch}
                onKeyDown={handleSearchSubmit}
                onFocus={() => {
                  if (searchResults.length > 0) {
                    setShowResults(true);
                  }
                }}
                placeholder="Search"
                className="w-56 rounded-md border border-slate-700 bg-slate-800 py-1.5 pl-9 pr-3 text-sm text-white placeholder:text-slate-400 outline-none focus:border-indigo-500"
              />

              {showResults && (
                <div className="absolute left-0 top-12 z-50 w-80 rounded-xl border border-slate-700 bg-slate-900 p-2 shadow-2xl">
                  {searchResults.length > 0 ? (
                    searchResults.map((dev) => (
                      <div
                        key={dev._id}
                        onClick={() => {
                          navigate(`/profile/${dev.slug}`);
                          setShowResults(false);
                          setSearchText("");
                        }}
                        className="flex cursor-pointer items-center gap-3 rounded-lg p-2 hover:bg-slate-800"
                      >
                        <img
                          src={getMediaUrl(dev.photoUrl)}
                          alt={dev.firstName}
                          className="h-8 w-8 rounded-full object-cover"
                        />
                        <div>
                          <p className="text-[13px] font-medium text-white">
                            {dev.fullName}
                          </p>
                          <p className="text-xs text-slate-400 mt-0.5 line-clamp-2">
                            {dev.headline || "Developer on DevConnect"}
                          </p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="p-3 text-sm text-slate-400">
                      No developers found
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Nav + Avatar */}
        {user && (
          <div className="ml-auto flex items-center gap-8">
            <NavLink
              to="/"
              className={({ isActive }) =>
                isActive
                  ? "flex flex-col items-center text-indigo-400"
                  : "flex flex-col items-center text-slate-300 hover:text-white"
              }
            >
              <Home size={16} />
              <span className="mt-0.5 font-semibold  text-xs">Feed</span>
            </NavLink>

            <NavLink
              to="/chats"
              className={({ isActive }) =>
                isActive
                  ? "flex flex-col items-center text-indigo-400"
                  : "flex flex-col items-center text-slate-300 hover:text-white"
              }
            >
              <MessageCircle size={16} />
              <span className="mt-0.5 text-xs">Chats</span>
            </NavLink>

            <div className="dropdown dropdown-end">
              <div
                tabIndex={0}
                role="button"
                className="btn btn-ghost btn-circle avatar"
              >
                <div className="w-10 rounded-full">
                  <img alt="Profile" src={getMediaUrl(user.photoUrl)} />
                </div>
              </div>

              <ul
                tabIndex={0}
                className="menu menu-sm dropdown-content z-50 mt-4 w-56 rounded-xl border border-slate-700 bg-slate-900 p-3 text-slate-200 shadow-2xl"
              >
                <li>
                  <Link
                    to="/profile"
                    className="rounded-lg text-slate-200 hover:bg-slate-800 hover:text-indigo-400"
                  >
                    Profile
                  </Link>
                </li>

                <li>
                  <Link
                    to="/post/my-posts"
                    className="rounded-lg text-slate-200 hover:bg-slate-800 hover:text-indigo-400"
                  >
                    My Posts
                  </Link>
                </li>

                <li>
                  <Link
                    to="/connections"
                    className="rounded-lg text-slate-200 hover:bg-slate-800 hover:text-indigo-400"
                  >
                    Connections
                  </Link>
                </li>

                <li>
                  <Link
                    to="/requests"
                    className="rounded-lg text-slate-200 hover:bg-slate-800 hover:text-indigo-400"
                  >
                    Requests
                  </Link>
                </li>

                <li>
                  <button
                    onClick={handleLogout}
                    className="rounded-lg text-red-400 hover:bg-red-500/10 hover:text-red-300"
                  >
                    Logout
                  </button>
                </li>
              </ul>
            </div>
          </div>
        )}
      </div>
      {/* // Mobile Navabar */}

      {user && <MobileNavbar />}
      {!user && <MobileNavbarWithoutLogin />}
    </>
  );
};

export default Navbar;
