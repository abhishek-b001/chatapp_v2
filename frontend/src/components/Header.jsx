import { useRef, useState } from "react";
import { Pencil, Trash2, LogOut, ChevronDown } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router";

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

  const photoSrc =
    user?.photo && user.photo !== "none" ? user.photo : "/default-avatar.png";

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

      <div className="relative">
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="flex items-center gap-2 rounded-xl bg-green-300 px-3 py-1.5 hover:bg-green-400"
        >
          <span className="text-[12px]">{user?.fullname}</span>

          <img
            src={photoSrc}
            alt="Profile"
            className="w-8 h-8 rounded-full object-cover"
          />

          <ChevronDown
            size={14}
            className={`transition-transform ${menuOpen ? "rotate-180" : ""}`}
          />
        </button>

        {menuOpen && (
          <div className="absolute right-0 top-full mt-2 w-40 bg-white border border-[#E1E3DB] rounded-lg shadow-md z-50 overflow-hidden text-[12px]">
            {/* Edit photo */}
            <button
              type="button"
              disabled={isUploading || isDeleting}
              onClick={() => fileInputRef.current?.click()}
              className="w-full flex items-center gap-2 px-3 py-2 hover:bg-[#F5F4F1] disabled:opacity-50"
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

            <div className="h-px bg-[#E1E3DB]" />

            {/* Delete account */}
            <button
              type="button"
              disabled={isDeleting || isUploading}
              onClick={handleDeleteAccount}
              className="w-full flex items-center gap-2 px-3 py-2 text-red-600 hover:bg-red-50 disabled:opacity-50"
            >
              <Trash2 size={14} />
              {isDeleting ? "Deleting..." : "Delete account"}
            </button>

            <div className="h-px bg-[#E1E3DB]" />

            {/* Logout */}
            <button
              type="button"
              disabled={isDeleting || isUploading}
              onClick={handleLogout}
              className="w-full flex items-center gap-2 px-3 py-2 hover:bg-[#F5F4F1] disabled:opacity-50"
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
