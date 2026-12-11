import { useRef, useState } from "react";
import { Upload, CheckCircle2, AlertCircle, Lock, UserCog } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { updateMyPassword } from "../../services/authService";
import { uploadAdminImages } from "../../services/adminService";
import { formatShortDate } from "../../utils/dateUtils";

const AdminProfile = () => {
  const { user, updateProfile } = useAuth();
  const avatarInputRef = useRef(null);

  const [profileForm, setProfileForm] = useState({
    name: user?.name || "",
    phone: user?.phone || "",
    avatar: user?.avatar || "",
    bio: user?.bio || "",
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setUploadingAvatar(true);
    setFeedback(null);
    try {
      const res = await uploadAdminImages([file]);
      const uploadedUrl = res?.images?.[0]?.url;
      if (uploadedUrl) {
        setProfileForm((p) => ({ ...p, avatar: uploadedUrl }));
      }
    } catch (err) {
      setFeedback({
        type: "error",
        message: err.response?.data?.message || "Failed to upload avatar.",
      });
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setFeedback(null);
    if (!profileForm.name.trim()) {
      setFeedback({ type: "error", message: "Name cannot be empty." });
      return;
    }

    setSavingProfile(true);
    try {
      await updateProfile({
        name: profileForm.name.trim(),
        phone: profileForm.phone.trim(),
        avatar: profileForm.avatar.trim(),
        bio: profileForm.bio.trim(),
      });
      setFeedback({
        type: "success",
        message: "Profile updated successfully.",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        message: err.response?.data?.message || "Failed to update profile.",
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    setFeedback(null);

    if (passwordForm.newPassword.length < 6) {
      setFeedback({
        type: "error",
        message: "New password must be at least 6 characters.",
      });
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setFeedback({
        type: "error",
        message: "New password and confirmation do not match.",
      });
      return;
    }

    setSavingPassword(true);
    try {
      const res = await updateMyPassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      setFeedback({
        type: "success",
        message: res?.message || "Password updated successfully.",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        message: err.response?.data?.message || "Failed to update password.",
      });
    } finally {
      setSavingPassword(false);
    }
  };

  const inputClass =
    "w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#181818] text-sm focus:outline-none focus:border-[#FF385C]";

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Profile &amp; Settings</h2>
        <p className="text-xs text-neutral-500 mt-0.5">
          Manage your property owner profile, contact details, and password
        </p>
      </div>

      {feedback && (
        <div
          className={`p-3.5 rounded-xl border flex items-center gap-2 text-sm ${
            feedback.type === "success"
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
              : "border-red-500/30 bg-red-500/10 text-red-500"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Profile Details */}
        <form
          onSubmit={handleSaveProfile}
          className="p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#1e1e1e] space-y-4"
        >
          <div className="flex items-center gap-2 border-b border-neutral-100 dark:border-neutral-800 pb-3">
            <UserCog className="w-4 h-4 text-[#FF385C]" />
            <h3 className="text-base font-bold">Owner Account Details</h3>
          </div>

          <div className="flex items-center gap-4">
            {profileForm.avatar ? (
              <img
                src={profileForm.avatar}
                alt={profileForm.name}
                className="w-16 h-16 rounded-full object-cover border border-neutral-200"
              />
            ) : (
              <div className="w-16 h-16 rounded-full bg-[#FF385C] text-white flex items-center justify-center text-xl font-bold uppercase">
                {profileForm.name?.[0] || "A"}
              </div>
            )}

            <div>
              <input
                ref={avatarInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleAvatarUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => avatarInputRef.current?.click()}
                disabled={uploadingAvatar}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-neutral-300 dark:border-neutral-700 text-xs font-semibold hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{uploadingAvatar ? "Uploading..." : "Upload Photo"}</span>
              </button>
              <p className="text-[11px] text-neutral-400 mt-1">
                Joined {formatShortDate(user?.createdAt)} · Admin (Property Owner)
              </p>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-1">
              Full Name
            </label>
            <input
              type="text"
              required
              value={profileForm.name}
              onChange={(e) =>
                setProfileForm((p) => ({ ...p, name: e.target.value }))
              }
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-1">
              Email Address
            </label>
            <input
              type="email"
              disabled
              value={user?.email || ""}
              className={`${inputClass} opacity-60 cursor-not-allowed`}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-1">
              Contact Phone
            </label>
            <input
              type="text"
              placeholder="+91 98765 43210"
              value={profileForm.phone}
              onChange={(e) =>
                setProfileForm((p) => ({ ...p, phone: e.target.value }))
              }
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-1">
              Host Bio
            </label>
            <textarea
              rows={3}
              placeholder="Tell guests about your hospitality and properties..."
              value={profileForm.bio}
              onChange={(e) =>
                setProfileForm((p) => ({ ...p, bio: e.target.value }))
              }
              className={inputClass}
            />
          </div>

          <button
            type="submit"
            disabled={savingProfile}
            className="btn-primary w-full text-sm disabled:opacity-50 cursor-pointer"
          >
            {savingProfile ? "Saving..." : "Save Profile"}
          </button>
        </form>

        {/* Password Update */}
        <form
          onSubmit={handleUpdatePassword}
          className="p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#1e1e1e] space-y-4 self-start"
        >
          <div className="flex items-center gap-2 border-b border-neutral-100 dark:border-neutral-800 pb-3">
            <Lock className="w-4 h-4 text-[#FF385C]" />
            <h3 className="text-base font-bold">Change Password</h3>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-1">
              Current Password
            </label>
            <input
              type="password"
              required
              value={passwordForm.currentPassword}
              onChange={(e) =>
                setPasswordForm((p) => ({ ...p, currentPassword: e.target.value }))
              }
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-1">
              New Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={passwordForm.newPassword}
              onChange={(e) =>
                setPasswordForm((p) => ({ ...p, newPassword: e.target.value }))
              }
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-1">
              Confirm New Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={passwordForm.confirmPassword}
              onChange={(e) =>
                setPasswordForm((p) => ({ ...p, confirmPassword: e.target.value }))
              }
              className={inputClass}
            />
          </div>

          <button
            type="submit"
            disabled={savingPassword}
            className="w-full py-3 rounded-xl bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 text-sm font-semibold hover:opacity-90 disabled:opacity-50 cursor-pointer"
          >
            {savingPassword ? "Updating..." : "Update Password"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminProfile;
