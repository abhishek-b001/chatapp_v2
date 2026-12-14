import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUp, Paperclip, X } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";

import API from "../../../api/axios.js";
import { addMessage } from "../../../redux/slices/chatSlice.js";

function TypingBox() {
  const [text, setText] = useState("");
  const [selectedImage, setSelectedImage] = useState(null);
  const [isSending, setIsSending] = useState(false);

  const fileInputRef = useRef(null);
  const dispatch = useDispatch();

  const receipent = useSelector((state) => state.chatAction.receipent);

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
      formData.append("image", selectedImage);
    }

    try {
      setIsSending(true);

      const response = await API.post(`/chat/me/${selectedContact}`, formData);

      if (response.data.status) {
        dispatch(addMessage(response.data.data));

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
    <div className="relative px-8 pt-3 pb-4 bg-white rounded-br-2xl">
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
        className="rounded-xl px-2 py-1.5 flex items-center bg-[#F5F4F1] border border-[#E1E3DB]"
      >
        <label
          htmlFor="upload-image"
          className={`cursor-pointer p-1 rounded-lg transition-colors ${
            selectedImage
              ? "text-[#315847] bg-[#E1EAE4]"
              : "text-[#202D28] hover:bg-[#EAE9E5]"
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
          placeholder="Write a message..."
          className="text-[14px] text-[#202D28] placeholder:text-[#202D28] outline-none flex-1 bg-transparent px-2 py-2"
        />

        <button
          type="submit"
          disabled={isSending || (!text.trim() && !selectedImage)}
          className="w-9 h-9 flex items-center justify-center bg-[#315847] text-white rounded-xl hover:bg-[#284B3B] disabled:opacity-50 transition-colors"
        >
          <ArrowUp size={20} />
        </button>
      </form>
    </div>
  );
}

export default TypingBox;
