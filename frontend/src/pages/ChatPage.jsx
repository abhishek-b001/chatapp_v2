import { useEffect, useRef } from "react";
import { useNavigate } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import Sidebar from "../components/ChatPage/Leftside/Sidebar.jsx";
import MessageScreen from "../components/ChatPage/Rightside/MessageScreen.jsx";

import {
  setMyself,
  addMessage,
  updateMyProfile,
  updateSelectedContact,
  markContactDeleted,
} from "../redux/slices/chatSlice.js";

import {
  setContacts,
  addContact,
  acceptContact,
  rejectContact,
  setOnlineUsers,
  setUserOnline,
  setUserOffline,
  updateContactActivity,
  clearUnreadCount,
  updateContactProfile,
  removeContact,
} from "../redux/slices/contactSlice.js";

import API from "../api/axios.js";
import { socket } from "../socket/socket.js";
import Header from "../components/Header.jsx";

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
      const senderId = String(message.senderId);
      const currentUserId = String(user._id);
      const contactId =
        senderId === currentUserId ? message.recipientId : message.senderId;

      if (!contactId) return;

      const isCurrentConversation =
        String(currentContact?.contact_id) === String(contactId);

      dispatch(
        updateContactActivity({
          contactId,
          message,
          incrementUnread:
            senderId !== currentUserId && !isCurrentConversation,
        }),
      );

      if (isCurrentConversation) {
        dispatch(addMessage(message));
        dispatch(clearUnreadCount(contactId));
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

    const handleProfileUpdated = (profile) => {
      dispatch(updateMyProfile(profile));
      dispatch(updateContactProfile(profile));
      dispatch(updateSelectedContact(profile));
    };

    const handleAccountDeleted = ({ userId }) => {
      if (String(userId) === String(user._id)) {
        socket.disconnect();
        navigate("/", { replace: true });
        return;
      }

      dispatch(removeContact(userId));
      dispatch(markContactDeleted(userId));
    };

    const handleConnectError = (err) => {
      console.error("Socket error:", err.message);
    };

    const handleConnect = () => {
      console.info("Socket connected:", socket.id);
    };

    // Register listeners
    socket.on("presence:initial", handleInitialPresence);
    socket.on("presence:update", handlePresenceUpdate);
    socket.on("new_connection_request", handleNewRequest);
    socket.on("new_message", handleNewMessage);
    socket.on("connection_request_updated", handleRequestUpdate);
    socket.on("user:profile_updated", handleProfileUpdated);
    socket.on("user:account_deleted", handleAccountDeleted);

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
      socket.off("user:profile_updated", handleProfileUpdated);
      socket.off("user:account_deleted", handleAccountDeleted);

      socket.off("connect", handleConnect);
      socket.off("connect_error", handleConnectError);

      socket.disconnect();
    };
  }, [user?._id, dispatch, navigate]);

  if (!user) {
    return <p>Loading...</p>;
  }

  return (
    <div className="px-8 pt-7 pb-8 bg-[#FAF9F7] h-screen w-full flex flex-col overflow-hidden">
      {/* Heading */}
      <Header />

      {/* Chat layout */}
      <div className="mt-4 flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border-[1.5px] border-[#D9D6CF] bg-[#F5F4F1] shadow-2xl sm:flex-row">
        <Sidebar />
        <MessageScreen />
      </div>
    </div>
  );
}

export default ChatPage;
