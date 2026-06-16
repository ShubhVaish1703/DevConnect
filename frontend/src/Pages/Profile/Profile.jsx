import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Camera, Calendar, User, FileText, Wrench, Newspaper } from "lucide-react";
import { addUser } from "../../utils/slices/userSlice";
import toast from "react-hot-toast";
import axiosInstance from "../../utils/axios";
import { getMediaUrl, uploadToS3 } from "../../utils/utils";

const Profile = () => {
  const { user } = useSelector((state) => state.user);
  const dispatch = useDispatch();

  const [isEditing, setIsEditing] = useState(false);

  const [formData, setFormData] = useState({
    photoUrl: user?.photoUrl || "",
    about: user?.about || "",
    headline: user?.headline || "",
    gender: user?.gender || "",
    age: user?.age || "",
    skills: user?.skills || [],
  });

  const [skillInput, setSkillInput] = useState("");
  const [selectedImage, setSelectedImage] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    try {
      setIsSaving(true);
      let photoUrl = user?.photoUrl;

      if (selectedImage) {
        photoUrl = await uploadToS3(selectedImage);
      }

      const payload = Object.fromEntries(
        Object.entries({
          ...formData,
          photoUrl,
        }).filter(
          ([_, value]) => value !== "" && value !== null && value !== undefined,
        ),
      );

      const res = await axiosInstance.patch("/profile/edit", payload);

      if (formData.photoUrl?.startsWith("blob:")) {
        URL.revokeObjectURL(formData.photoUrl);
      }

      setSelectedImage(null);

      dispatch(
        addUser({
          ...user,
          ...payload,
        }),
      );

      setFormData((prev) => ({
        ...prev,
        photoUrl,
      }));

      toast.success(res?.data?.message || "Profile updated successfully");

      setIsEditing(false);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to update profile");
    } finally {
      setIsSaving(false);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (formData.photoUrl?.startsWith("blob:")) {
      URL.revokeObjectURL(formData.photoUrl);
    }

    const previewUrl = URL.createObjectURL(file);

    setSelectedImage(file);

    setFormData((prev) => ({
      ...prev,
      photoUrl: previewUrl,
    }));
  };

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const addSkill = () => {
    const skill = skillInput.trim();

    if (!skill) return;

    if (formData.skills.includes(skill)) {
      toast.error("Skill already added");
      return;
    }

    if (formData.skills.length >= 12) {
      toast.error("Maximum 12 skills allowed");
      return;
    }

    setFormData((prev) => ({
      ...prev,
      skills: [...prev.skills, skill],
    }));

    setSkillInput("");
  };

  const removeSkill = (skillToRemove) => {
    setFormData((prev) => ({
      ...prev,
      skills: prev.skills.filter((skill) => skill !== skillToRemove),
    }));
  };

  const handleCancel = () => {
    if (formData.photoUrl?.startsWith("blob:")) {
      URL.revokeObjectURL(formData.photoUrl);
    }

    setSelectedImage(null);

    setFormData({
      photoUrl: user?.photoUrl || "",
      about: user?.about || "",
      gender: user?.gender || "",
      headline: user?.headline || "",
      age: user?.age || "",
      skills: user?.skills || [],
    });

    setIsEditing(false);
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white">
        Loading profile...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 px-3 md:px-6 py-5 md:py-10 text-white">
      <div className="mx-auto max-w-4xl rounded-2xl border border-slate-800 bg-slate-900 p-2.5 md:p-8 shadow-xl">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-base md:text-xl font-semibold">My Profile</h1>

          {!isEditing ? (
            <button
              onClick={() => setIsEditing(true)}
              className="btn btn-primary"
            >
              Edit Profile
            </button>
          ) : (
            <div className="flex gap-2">
              <button onClick={handleSave} className="btn btn-success">
                {isSaving ? (
                  <>
                    <span className="loading loading-spinner max-md:text-sm loading-sm"></span>
                    Saving...
                  </>
                ) : (
                  "Save Changes"
                )}
              </button>

              <button onClick={handleCancel} className="btn max-md:text-sm btn-outline">
                Cancel
              </button>
            </div>
          )}
        </div>

        <div className="flex flex-col items-center gap-4">
          <div className="relative">
            <img
              src={getMediaUrl(formData.photoUrl)}
              alt="profile"
              className="h-32 w-32 rounded-full border-4 border-indigo-500 object-cover"
            />

            <label className="absolute bottom-1 right-1 cursor-pointer rounded-full bg-indigo-600 p-2 hover:bg-indigo-500">
              <Camera size={16} />
              {isEditing && (
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
              )}
            </label>
          </div>
          {isEditing && <p className="text-slate-400">Change profile photo</p>}
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2 text-sm">
          <div>
            <label className="mb-2 flex items-center gap-2 text-sm text-slate-300">
              <User size={16} /> First Name
            </label>
            <input
              name="firstName"
              type="text"
              value={user.firstName}
              // onChange={handleChange}
              disabled={true}
              // disabled={!isEditing}
              className="w-full rounded-lg border text-sm border-slate-700 bg-slate-950 px-4 py-2.5 outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="mb-2 flex items-center gap-2 text-sm text-slate-300">
              <User size={16} /> Last Name
            </label>
            <input
              type="text"
              name="lastName"
              value={user.lastName}
              // onChange={handleChange}
              disabled={true}
              // disabled={!isEditing}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-2.5 outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        <div className="mt-6 grid gap-6  text-sm">
          <div>
            <label className="mb-2 flex items-center gap-2 text-sm text-slate-300">
              <Newspaper size={16} /> Headline
            </label>
            <input
              type="text"
              name="headline"
              value={formData.headline}
              onChange={handleChange}
              disabled={!isEditing}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-2.5 outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-2 text-sm">
          <div>
            <label className="mb-2 flex items-center gap-2 text-sm text-slate-300">
              <Calendar size={16} /> Age
            </label>
            <input
              type="number"
              min="18"
              name="age"
              value={formData.age}
              onChange={handleChange}
              disabled={!isEditing}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-2.5 outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="mb-2 flex items-center gap-2 text-sm text-slate-300">
              Gender
            </label>
            <select
              name="gender"
              value={formData.gender}
              onChange={handleChange}
              disabled={!isEditing}
              className="w-full select select-bordered  rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-indigo-500 text-sm"
            >
              <option value="">Select Gender</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="others">Others</option>
            </select>
          </div>
        </div>

        <div className="mt-6">
          <label className="mb-2 flex items-center gap-2 text-sm text-slate-300">
            <FileText size={16} /> About
          </label>
          <textarea
            rows="4"
            name="about"
            value={formData.about}
            onChange={handleChange}
            disabled={!isEditing}
            className="w-full resize-none rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-indigo-500 text-sm"
          />
        </div>

        {/* Skills */}
        <div className="mt-6">
          <label className="flex items-center gap-2 text-sm text-slate-300 ">
            <Wrench size={16} />
            Skills ({formData.skills.length}/12)
          </label>

          <div className="flex flex-wrap gap-2 my-2 mb-4">
            {formData.skills.map((skill) => (
              <div
                key={skill}
                className="badge text-sm badge-primary gap-2 p-4"
              >
                {skill}

                {isEditing && (
                  <button
                    type="button"
                    onClick={() => removeSkill(skill)}
                    className="font-semibold cursor-pointer"
                  >
                    ×
                  </button>
                )}
              </div>
            ))}
          </div>

          {isEditing && formData.skills.length < 12 && (
            <div className="flex gap-2">
              <input
                type="text"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                placeholder="Add skill"
                className="w-full text-sm resize-none rounded-lg border border-slate-700 bg-slate-950 px-4 py-2.5 outline-none focus:border-indigo-500"
              />

              <button
                type="button"
                onClick={addSkill}
                className="btn btn-primary"
              >
                Add
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
