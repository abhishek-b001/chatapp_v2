import { useEffect, useRef } from "react";
import { useNavigate } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { LogOut } from "lucide-react";

import Sidebar from "../components/ChatPage/Leftside/Sidebar.jsx";
import MessageScreen from "../components/ChatPage/Rightside/MessageScreen.jsx";

import { setMyself, addMessage } from "../redux/slices/chatSlice.js";

import {
  setContacts,
  addContact,
  acceptContact,
  rejectContact,
  setOnlineUsers,
  setUserOnline,
  setUserOffline,
} from "../redux/slices/contactSlice.js";

import API from "../api/axios.js";
import { socket } from "../socket/socket.js";

function ChatPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const user = useSelector((state) => state.chatAction.myProfile);

  const selectedContact = useSelector((state) => state.chatAction.receipent);

  // Keep latest selected contact without reconnecting socket
  const selectedContactRef = useRef(selectedContact);

  useEffect(() => {
    selectedContactRef.current = selectedContact;
  }, [selectedContact]);

  // 1. Check authentication
  useEffect(() => {
    const checkSession = async () => {
      try {
        const { data } = await API.get("/auth/me");

        if (data.success) {
          dispatch(setMyself(data.user));
        } else {
          navigate("/", { replace: true });
        }
      } catch (err) {
        console.error("Session error:", err.response?.data || err.message);

        navigate("/", { replace: true });
      }
    };

    checkSession();
  }, [dispatch, navigate]);

  // 2. Fetch contacts
  useEffect(() => {
    if (!user?._id) return;

    const fetchContacts = async () => {
      try {
        const { data } = await API.get("/chat/me");
        dispatch(setContacts(data.contacts));
      } catch (err) {
        console.error(
          "Contact fetching error:",
          err.response?.data || err.message,
        );
      }
    };

    fetchContacts();
  }, [user?._id, dispatch]);

  // 3. Socket connection and realtime listeners
  useEffect(() => {
    if (!user?._id) return;

    // Presence
    const handleInitialPresence = (ids) => {
      dispatch(setOnlineUsers(ids));
    };

    const handlePresenceUpdate = ({ userId, isOnline }) => {
      dispatch(isOnline ? setUserOnline(userId) : setUserOffline(userId));
    };

    // New connection request
    const handleNewRequest = (requestData) => {
      dispatch(addContact(requestData));
    };

    // Incoming message
    const handleNewMessage = (message) => {
      const currentContact = selectedContactRef.current;

      if (String(message.senderId) === String(currentContact?.contact_id)) {
        dispatch(addMessage(message));
      }
    };

    // Connection request action
    const handleRequestUpdate = ({ contact_id, action }) => {
      if (action === "accepted") {
        dispatch(acceptContact(contact_id));
      }

      if (action === "rejected") {
        dispatch(rejectContact(contact_id));
      }
    };

    // Connection status
    const handleConnect = () => {
      console.log("Socket connected:", socket.id);
    };

    const handleConnectError = (err) => {
      console.error("Socket error:", err.message);
    };

    // Register listeners
    socket.on("presence:initial", handleInitialPresence);
    socket.on("presence:update", handlePresenceUpdate);
    socket.on("new_connection_request", handleNewRequest);
    socket.on("new_message", handleNewMessage);
    socket.on("connection_request_updated", handleRequestUpdate);

    socket.on("connect", handleConnect);
    socket.on("connect_error", handleConnectError);

    // Connect once
    socket.connect();

    return () => {
      socket.off("presence:initial", handleInitialPresence);
      socket.off("presence:update", handlePresenceUpdate);
      socket.off("new_connection_request", handleNewRequest);
      socket.off("new_message", handleNewMessage);
      socket.off("connection_request_updated", handleRequestUpdate);

      socket.off("connect", handleConnect);
      socket.off("connect_error", handleConnectError);

      socket.disconnect();
    };
  }, [user?._id, dispatch]);

  // 4. Logout
  const handleLogout = async () => {
    try {
      const { data } = await API.post("/auth/logout");

      if (data.success) {
        socket.disconnect();
        navigate("/", { replace: true });
      }
    } catch (err) {
      console.error("Logout error:", err.response?.data || err.message);
    }
  };

  if (!user) {
    return <p>Loading...</p>;
  }

  return (
    <div className="px-8 pt-7 pb-8 bg-[#FAF9F7] h-screen w-full flex flex-col overflow-hidden">
      {/* Heading */}
      <div className="flex justify-between items-center text-[#202D28]">
        <h1 className="font-inter font-[650] text-[24px]">keep between</h1>

        <h1 className="font-cormorant italic font-medium text-[20px]">
          Your people, a little closer.
        </h1>

        <div className="flex items-center gap-1.5 font-inter text-[12px]">
          <div className="flex items-center gap-2 rounded-xl bg-green-300 p-2">
            <p>{user.fullname}</p>

            <img
              src={user.photo || "/default-avatar.png"}
              alt="Profile"
              className="w-9 h-9 rounded-full object-cover"
            />
          </div>

          <button
            className="bg-red-500 text-white flex py-1.5 px-1 rounded-sm"
            onClick={handleLogout}
          >
            <LogOut strokeWidth={1.5} size={18} />
          </button>
        </div>
      </div>

      {/* Chat layout */}
      <div className="flex flex-1 min-h-0 overflow-hidden border-[1.5px] border-[#E1E3DB] mt-4 rounded-2xl bg-[#F5F4F1] shadow-2xl">
        <Sidebar />
        <MessageScreen />
      </div>
    </div>
  );
}

export default ChatPage;
