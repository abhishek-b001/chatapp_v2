import { Check, X } from "lucide-react";
import API from "../../../api/axios.js";
import { useDispatch, useSelector } from "react-redux";
import {
  acceptContact,
  rejectContact,
} from "../../../redux/slices/contactSlice.js";

function Contact(props) {
  const { data } = props;
  const dispatch = useDispatch();

  const onlineUsers = useSelector((state) => state.contactList.onlineUsers);

  const isOnline = onlineUsers.includes(String(data.contact_id));

  const onAccept = async (senderId) => {
    const response = await API.post("/chat/me/search/action", {
      senderId,
      action: "accepted",
    });

    if (response.data.status) {
      dispatch(acceptContact(senderId));
      alert(response.data.message);
    } else {
      alert(response.data.message);
    }
  };

  const onReject = async (senderId) => {
    const response = await API.post("/chat/me/search/action", {
      senderId,
      action: "rejected",
    });

    if (response.data.status) {
      dispatch(rejectContact(senderId));
      alert(response.data.message);
    } else {
      alert(response.data.message);
    }
  };

  return (
    <div
      onClick={data.contact_status === "pending" ? undefined : props.onClick}
      className={`group p-3 rounded-xl flex items-center gap-2.5 mb-2 transition-all duration-200 ${
        data.contact_status === "pending"
          ? "hover:bg-[#E7EDE3]/50"
          : "hover:bg-[#E7EDE3] hover:shadow-sm cursor-pointer"
      } ${props.selected ? "bg-[#E7EDE3]" : ""}`}
    >
      <div className="relative w-12 h-12 shrink-0">
        {/* Logo */}
        <img
          src={`data:image/jpeg;base64,${data.contact_photo}`}
          alt={data.contact_fullname || "User"}
          className="w-full h-full rounded-full object-cover"
        />

        {/* Online /Offline indicator */}
        <div
          title={isOnline ? "Online" : "Offline"}
          className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${
            isOnline ? "bg-[#1eb12f]" : "bg-gray-400"
          }`}
        />
      </div>

      <div className="flex flex-col flex-1 gap-1 min-w-0">
        <h1 className="text-[14px] font-semibold">{data.contact_fullname}</h1>
        <p className="text-[11px] font-normal text-[#777E75] wrap-break-word">
          {data.contact_about}
        </p>
      </div>

      <div className="w-16 text-[9px] flex flex-col items-center gap-1 shrink-0">
        <h1>
          {data.lastMessageAt
            ? new Date(data.lastMessageAt).toLocaleTimeString("en-IN", {
                hour: "2-digit",
                minute: "2-digit",
              })
            : ""}
        </h1>

        {console.log("Contact card data:", data)}

        {data?.contact_status?.toLowerCase() === "pending" && (
          <>
            {data?.request_type?.toLowerCase() !== "received" && (
              <div className="bg-amber-500 text-white rounded-sm text-center px-1.5 py-1 text-[10px] font-bold">
                SENT
              </div>
            )}

            {data?.request_type?.toLowerCase() === "received" && (
              <>
                <div className="group-hover:hidden bg-red-400 text-white rounded-sm text-center px-1.5 py-1 text-[10px] font-bold">
                  RECEIVED
                </div>

                <div className="hidden group-hover:flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onAccept?.(data.contact_id);
                    }}
                    className="p-1 rounded-md bg-[#638D68] text-white hover:bg-[#527757] transition-colors cursor-pointer"
                    title="Accept"
                  >
                    <Check className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onReject?.(data.contact_id);
                    }}
                    className="p-1 rounded-md bg-red-400 text-white hover:bg-red-500 transition-colors cursor-pointer"
                    title="Reject"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default Contact;
