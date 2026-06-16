import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import axiosInstance from "../../utils/axios";
import { LoaderCircle } from "lucide-react";
import ProfileCard from "../../components/UserProfilePage/ProfileCard";
import MoreProfilesSidebar from "../../components/UserProfilePage/MoreProfilesSidebar";
import { useSelector } from "react-redux";
import UserPosts from "../../components/UserProfilePage/UserPosts";

const UserProfile = () => {
  const { user } = useSelector((state) => state.user);
  const { slug } = useParams();
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchProfile = async () => {
    if (user?.slug === slug) {
      navigate("/profile");
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const res = await axiosInstance.get(
        `/user/getProfile/${slug}`
      );

      setData(res?.data?.data || null);
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        "Failed to fetch profile";

      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, [slug]);

  // LOADING STATE
  if (loading) {
    return (
      <div className="flex h-[90vh] items-center justify-center gap-2 text-white">
        <LoaderCircle className="animate-spin w-4 h-4" />
        Loading...
      </div>
    );
  }

  // ERROR STATE
  if (error) {
    return (
      <div className="min-h-[90vh] flex items-center justify-center text-red-400">
        <div className="text-center space-y-3">
          <p className="text-lg font-medium">
            Something went wrong
          </p>
          <p className="text-sm text-slate-400">
            {error}
          </p>
        </div>
      </div>
    );
  }

  // MAIN UI
  return (
    <div className="min-h-screen bg-slate-950 text-white px-3 md:px-6 py-5 md:py-8">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* LEFT SIDE - PROFILE */}
        <div className="lg:col-span-8 space-y-2.5 md:space-y-4">
          <ProfileCard
            user={data?.user}
            requestId={data?.requestId}
            connectionStatus={data?.connectionStatus}
          />

          <UserPosts user={data?.user} />
        </div>

        {/* RIGHT SIDE - MORE PROFILES */}
        <div className="lg:col-span-4">
          <MoreProfilesSidebar
            profiles={data?.moreProfilesForYou ?? []}
          />
        </div>

      </div>
    </div>
  );
};

export default UserProfile;