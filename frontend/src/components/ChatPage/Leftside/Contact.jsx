import { Check, X } from "lucide-react";
import API from "../../../api/axios.js";
import { useDispatch, useSelector } from "react-redux";
import {
  acceptContact,
  rejectContact,
} from "../../../redux/slices/contactSlice.js";
import User from "../../../assets/User.png";

function formatContactTime(value) {
  if (!value) return "";

  const date = new Date(value);
  const now = new Date();

  const startOfDay = (d) =>
    new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const dayDiff = Math.round((startOfDay(now) - startOfDay(date)) / 86400000);

  if (dayDiff <= 0) {
    return date
      .toLocaleTimeString("en-IN", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      })
      .toUpperCase();
  }

  if (dayDiff === 1) return "Yesterday";

  return date.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

function Contact(props) {
  const { data } = props;
  const dispatch = useDispatch();

  const onlineUsers = useSelector((state) => state.contactList.onlineUsers);
  const myProfileId = useSelector((state) => state.chatAction.myProfile?._id);

  const isOnline = onlineUsers.includes(String(data.contact_id));
  const isPending = data?.contact_status?.toLowerCase() === "pending";
  const isReceived = data?.request_type?.toLowerCase() === "received";
  const latestMessage = data.lastMessage;
  const latestMessageText =
    latestMessage?.text || (latestMessage?.image ? "Photo" : data.contact_about);
  const latestMessagePreview = latestMessage
    ? `${String(latestMessage.senderId) === String(myProfileId) ? "You: " : ""}${latestMessageText}`
    : data.contact_about;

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
      onClick={isPending ? undefined : props.onClick}
      className={`group mb-1 flex cursor-pointer items-center gap-3 rounded-xl p-2.5 transition-colors duration-200 ${
        props.selected
          ? "bg-[#EEEFFD]"
          : isPending
            ? "cursor-default"
            : "hover:bg-[#ECEBF2]"
      }`}
    >
      <div className="relative shrink-0 rounded-full">
        <img
          src={data.contact_photo || User}
          alt="User"
          className="h-9 w-9 rounded-full object-cover"
        />

        {isOnline && (
          <div
            title="Online"
            className={`absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-[#F5F4F1] bg-[#638D68] ${
              props.selected ? "border-[#EEEFFD]" : ""
            }`}
          />
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-baseline justify-between gap-2">
          <h1 className="truncate text-[13px] font-semibold text-[#171A24]">
            {data.contact_fullname}
          </h1>
          <span className="shrink-0 text-[10px] text-[#626776]">
            {formatContactTime(data.lastMessageAt)}
          </span>
        </div>

        <div className="flex min-h-6 items-center justify-between gap-2">
          <p className="truncate text-[11px] text-[#626776]">
            {latestMessagePreview}
          </p>

          {!isPending && data.unreadCount > 0 && (
            <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-[#4B4FE0] px-1.5 text-[10px] font-semibold text-white">
              {data.unreadCount}
            </span>
          )}

          {isPending && !isReceived && (
            <div className="shrink-0 rounded-full bg-[#4B4FE0] px-2.5 py-0.5 text-[10px] font-medium text-white shadow-sm">
              Sent
            </div>
          )}

          {isPending && isReceived && (
            <>
              <div className="shrink-0 rounded-full bg-[#4B4FE0] px-2.5 py-0.5 text-[10px] font-medium text-white shadow-sm group-hover:hidden">
                Received
              </div>

              <div className="hidden shrink-0 items-center gap-1.5 group-hover:flex">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onAccept?.(data.contact_id);
                  }}
                  className="cursor-pointer rounded-full bg-[#4B4FE0] p-1 text-white shadow-sm transition-all hover:bg-[#3D41C5] active:scale-95"
                  title="Accept"
                  aria-label="Accept request"
                >
                  <Check className="h-3.5 w-3.5" />
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onReject?.(data.contact_id);
                  }}
                  className="cursor-pointer rounded-full border border-[#E1E3DB] bg-white p-1 text-[#777E75] transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                  title="Reject"
                  aria-label="Reject request"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default Contact;
