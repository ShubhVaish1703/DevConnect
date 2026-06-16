import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import axiosInstance from "../utils/axios";
import { addUser, removeUser, setAuthChecked } from "../utils/slices/userSlice";
import { connectSocket } from "../utils/socket";

const AuthProvider = ({ children }) => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.user);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await axiosInstance.get("/profile");
        dispatch(addUser(res.data.data));
      } catch {
        dispatch(removeUser());
      } finally {
        dispatch(setAuthChecked(true));
      }
    };

    checkAuth();
  }, [dispatch]);

  // SOCKET CONNECTION LOGIC
  useEffect(() => {
    if (user?._id) {
      connectSocket(user._id);
    }
  }, [user]);

  return children;
};

export default AuthProvider;
