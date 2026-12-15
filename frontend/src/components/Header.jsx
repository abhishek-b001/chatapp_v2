import { useRef, useState } from "react";
import { Pencil, Trash2, LogOut, ChevronDown } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router";
import User from "../assets/User.png";

import API from "../api/axios.js";
import { socket } from "../socket/socket.js";
import { setMyself } from "../redux/slices/chatSlice.js";

function Header() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const user = useSelector((state) => state.chatAction.myProfile);

  const fileInputRef = useRef(null);

  const [menuOpen, setMenuOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const photoSrc = user?.photo && user.photo !== "none" ? user.photo : "";

  // Update photo
  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("photo", file);

    setIsUploading(true);

    try {
      const { data } = await API.patch("/chat/me/photo", formData);

      if (data.status) {
        dispatch(setMyself(data.data));
      }
    } catch (err) {
      alert(err.response?.data?.message || "Photo upload failed");
    } finally {
      setIsUploading(false);
      e.target.value = "";
      setMenuOpen(false);
    }
  };

  // Delete account
  const handleDeleteAccount = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to permanently delete your account?",
    );

    if (!confirmed) return;

    setIsDeleting(true);

    try {
      const { data } = await API.delete("/chat/me");

      if (data.status) {
        socket.disconnect();
        navigate("/", { replace: true });
      }
    } catch (err) {
      alert(err.response?.data?.message || "Account deletion failed");
    } finally {
      setIsDeleting(false);
    }
  };

  // Logout
  const handleLogout = async () => {
    try {
      const { data } = await API.post("/auth/logout");

      if (data.success) {
        socket.disconnect();
        navigate("/", { replace: true });
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="flex justify-between items-center text-[#202D28]">
      <h1 className="font-inter font-[650] text-[24px]">keep between</h1>

      <h1 className="font-cormorant italic font-medium text-[20px]">
        Your people, a little closer.
      </h1>

      {/* User Profile */}
      <div className="relative">
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="flex items-center gap-2 rounded-xl border border-white/40 bg-white/20 px-3 py-1.5
               shadow-[0_8px_32px_rgba(31,38,135,0.15),inset_0_1px_0_rgba(255,255,255,0.5)]
               backdrop-blur-xl backdrop-saturate-150 transition-all duration-200
               hover:bg-white/30 hover:shadow-[0_8px_32px_rgba(31,38,135,0.25),inset_0_1px_0_rgba(255,255,255,0.6)]
               active:scale-[0.98]"
        >
          <span className="text-[14px] font-medium text-gray-800 mr-2">
            {user?.fullname}
          </span>

          <img
            src={photoSrc || User}
            className="h-8 w-8 rounded-full object-cover ring-2 ring-white/60"
          />

          <ChevronDown
            size={14}
            className={`text-gray-700 transition-transform duration-200 ${
              menuOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        {menuOpen && (
          <div
            className="absolute right-0 top-full z-50 mt-2 w-44 overflow-hidden rounded-xl border border-white/40
                 bg-white/30 text-[12px] backdrop-blur-2xl backdrop-saturate-150
                 shadow-[0_8px_32px_rgba(31,38,135,0.2),inset_0_1px_0_rgba(255,255,255,0.6)]"
          >
            {/* Edit photo */}
            <button
              type="button"
              disabled={isUploading || isDeleting}
              onClick={() => fileInputRef.current?.click()}
              className="flex w-full items-center gap-2 px-3 py-2.5 text-gray-800 transition-colors
                   hover:bg-white/40 disabled:opacity-50"
            >
              <Pencil size={14} />
              {isUploading ? "Uploading..." : "Edit photo"}
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handlePhotoChange}
            />

            <div className="h-px bg-white/40" />

            {/* Delete account */}
            <button
              type="button"
              disabled={isDeleting || isUploading}
              onClick={handleDeleteAccount}
              className="flex w-full items-center gap-2 px-3 py-2.5 text-red-600 transition-colors
                   hover:bg-red-500/15 disabled:opacity-50"
            >
              <Trash2 size={14} />
              {isDeleting ? "Deleting..." : "Delete account"}
            </button>

            <div className="h-px bg-white/40" />

            {/* Logout */}
            <button
              type="button"
              disabled={isDeleting || isUploading}
              onClick={handleLogout}
              className="flex w-full items-center gap-2 px-3 py-2.5 text-gray-800 transition-colors
                   hover:bg-white/40 disabled:opacity-50"
            >
              <LogOut size={14} />
              Logout
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default Header;
