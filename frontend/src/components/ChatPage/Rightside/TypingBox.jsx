import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUp, Paperclip, X } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";

import API from "../../../api/axios.js";
import { addMessage } from "../../../redux/slices/chatSlice.js";
import { updateContactActivity } from "../../../redux/slices/contactSlice.js";

function TypingBox() {
  const [text, setText] = useState("");
  const [selectedImage, setSelectedImage] = useState(null);
  const [isSending, setIsSending] = useState(false);

  const fileInputRef = useRef(null);
  const dispatch = useDispatch();

  const receipent = useSelector((state) => state.chatAction.receipent);
  const recipientName = receipent?.contact_fullname?.split(" ")[0] || "someone";

  // Create and clean up preview URL
  const previewUrl = useMemo(() => {
    if (!selectedImage) return null;

    return URL.createObjectURL(selectedImage);
  }, [selectedImage]);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleImageAdd = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Image size must be less than 5 MB.");
      e.target.value = "";
      return;
    }

    setSelectedImage(file);
  };

  const removeImage = () => {
    setSelectedImage(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if ((!text.trim() && !selectedImage) || isSending) return;

    const selectedContact = receipent?.contact_id;

    if (!selectedContact) return;

    const formData = new FormData();

    formData.append("message", text.trim());

    if (selectedImage) {
      formData.append("photo", selectedImage);
    }

    try {
      setIsSending(true);

      const response = await API.post(`/chat/me/${selectedContact}`, formData);

      if (response.data.status) {
        const newMessage = response.data.data;
        dispatch(addMessage(newMessage));
        dispatch(
          updateContactActivity({
            contactId: selectedContact,
            message: newMessage,
          }),
        );

        setText("");
        removeImage();
      }
    } catch (err) {
      console.error(
        "Message sending error:",
        err.response?.data || err.message,
      );
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="relative border-t border-[#E8E6E0] bg-white px-5 py-3 sm:px-6 lg:px-8">
      {/* Floating image preview */}
      {previewUrl && (
        <div className="absolute bottom-full left-8 mb-2 z-30">
          <div className="relative bg-white p-1.5 rounded-xl border border-[#E1E3DB] shadow-lg">
            <img
              src={previewUrl}
              alt="Selected image"
              className="w-24 h-24 rounded-lg object-cover"
            />

            <button
              type="button"
              onClick={removeImage}
              className="absolute -top-2 -right-2 w-6 h-6 flex items-center justify-center bg-[#202D28] text-white rounded-full shadow-md hover:bg-[#315847] transition-colors"
              title="Remove image"
            >
              <X size={14} />
            </button>
          </div>
        </div>
      )}

      {/* Message input */}
      <form
        onSubmit={handleSubmit}
        className="flex items-center rounded-xl border border-[#E4E2DC] bg-[#F5F4F1] px-2 py-1.5"
      >
        <label
          htmlFor="upload-image"
          className={`cursor-pointer p-1 rounded-lg transition-colors ${
            selectedImage
              ? "bg-[#EEEFFD] text-[#4B4FE0]"
              : "text-[#626776] hover:bg-[#ECEBF2]"
          }`}
        >
          <Paperclip className="w-5 h-5" />
        </label>

        <input
          ref={fileInputRef}
          id="upload-image"
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleImageAdd}
        />

        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          type="text"
          placeholder={`Write to ${recipientName}...`}
          className="flex-1 bg-transparent px-2 py-2 text-[13px] text-[#171A24] outline-none placeholder:text-[#626776]"
        />

        <button
          type="submit"
          disabled={isSending || (!text.trim() && !selectedImage)}
          className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#4B4FE0] text-white transition-colors hover:bg-[#3D41C5] disabled:opacity-50"
        >
          <ArrowUp size={20} />
        </button>
      </form>
    </div>
  );
}

export default TypingBox;
