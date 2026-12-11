import { ArrowUp } from "lucide-react";
import { useState } from "react";
import API from "../../../api/axios.js";
import { useDispatch, useSelector } from "react-redux";
import { addMessage } from "../../../redux/slices/chatSlice.js";

function TypingBox() {
  const [text, setText] = useState("");
  const dispatch = useDispatch();

  const receipent = useSelector((state) => {
    return state.chatAction.receipent;
  });

  const handleChange = (e) => {
    setText(e.target.value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;

    const selectedContact = receipent?.contact_id;
    try {
      const response = await API.post(`/chat/me/${selectedContact}`, {
        message: {
          text,
          image: undefined,
        },
      });

      if (response.data.status) {
        dispatch(addMessage(response.data.data));
        setText("");
        return;
      }

      alert(response.data.message);
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <>
      <div className="px-8 pt-3 pb-4 bg-white rounded-br-2xl">
        <form
          onSubmit={handleSubmit}
          className="rounded-xl px-2 py-1.5 flex items-center bg-[#F5F4F1] border border-[#E1E3DB]"
        >
          <input
            value={text}
            onChange={(e) => {
              handleChange(e);
            }}
            type="text"
            placeholder="Write to Maya..."
            className="text-[14px] text-[#202D28] placeholder:text-[#202D28] outline-none flex-1 bg-transparent px-2 py-2"
          />

          <button
            type="submit"
            className="w-9 h-9 flex items-center justify-center bg-[#315847] text-white rounded-xl hover:bg-[#284B3B] transition-colors"
          >
            <ArrowUp size={20} />
          </button>
        </form>
      </div>
    </>
  );
}

export default TypingBox;
