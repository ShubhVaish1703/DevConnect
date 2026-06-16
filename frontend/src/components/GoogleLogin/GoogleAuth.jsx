import { GoogleLogin } from "@react-oauth/google";
import toast from "react-hot-toast";
import axiosInstance from "../../utils/axios";
import { addUser } from "../../utils/slices/userSlice";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";

function GoogleAuth() {
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const handleSuccess = async (credentialResponse) => {
        try {
            if (!credentialResponse?.credential) {
                toast.error("Google token missing");
                return;
            }

            const res = await axiosInstance.post("/auth/google", {
                token: credentialResponse.credential,
            });

            const user = res?.data?.data;
            dispatch(addUser(user));
            const message = "Welcome back!";
            toast.success(message);
            navigate("/");

        } catch (err) {
            const message = err?.response?.data?.message || "Something went wrong!";
            toast.error(message);
        }
    };

    return (
        <div className="py-4 flex flex-col justify-center items-center w-full">
            <GoogleLogin
                onSuccess={handleSuccess}
                onError={() => console.log("Google Login Failed")}
                theme="filled_blue"
            />
        </div>
    );
}

export default GoogleAuth;