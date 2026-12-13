import Sidebar from "../components/ChatPage/Leftside/Sidebar.jsx";
import MessageScreen from "../components/ChatPage/Rightside/MessageScreen.jsx";
import { LogOut } from "lucide-react";

import { useNavigate } from "react-router";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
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

  // Taking user Details
  const user = useSelector((state) => {
    return state.chatAction.myProfile;
  });

  const selectedContact = useSelector((state) => state.chatAction.receipent);

  // Check user session
  useEffect(() => {
    const checkSession = async () => {
      try {
        const response = await API.get("/auth/me");
        const { success, user } = response.data;
        if (success) {
          dispatch(setMyself(user));
        }
      } catch (err) {
        console.log("Error on /chat: \n", err.response.data);
        const { success, message } = err.response.data;
        // If user not logged in & trying to access /chat.
        if (!success) {
          navigate("/");
          alert(message || err.message);
        }
      }
    };

    checkSession();
  }, [navigate, dispatch]);

  // Bring Contacts
  useEffect(() => {
    if (!user?.phonenumber) return;
    // console.log(user);
    const bringContacts = async () => {
      const response = await API.get("/chat/me", {
        params: {
          phonenumber: user.phonenumber,
        },
      });

      const { contacts } = response.data;
      console.log("Contacts of /chat/me: ", contacts);

      dispatch(setContacts(contacts));
    };

    bringContacts();
  }, [dispatch, user]);

  // Setting Online/offline status of users.
  useEffect(() => {
    if (!user?._id) return;

    const handleInitial = (ids) => {
      dispatch(setOnlineUsers(ids));
    };

    const handleUpdate = ({ userId, isOnline }) => {
      dispatch(isOnline ? setUserOnline(userId) : setUserOffline(userId));
    };

    socket.on("presence:initial", handleInitial);
    socket.on("presence:update", handleUpdate);

    socket.connect();

    return () => {
      socket.off("presence:initial", handleInitial);
      socket.off("presence:update", handleUpdate);
      socket.disconnect();
    };
  }, [user?._id, dispatch]);

  // Real time request useEffect
  useEffect(() => {
    if (!user?._id) return;

    const handleNewRequest = (requestData) => {
      console.log("New connection request:", requestData);

      dispatch(addContact(requestData));
    };

    socket.on("new_connection_request", handleNewRequest);

    return () => {
      socket.off("new_connection_request", handleNewRequest);
    };
  }, [user?._id, dispatch]);

  // Real time messages update to receiver
  useEffect(() => {
    const handleNewMessage = (message) => {
      console.log("Incoming message:", message);

      // Check whether the message is from
      // the contact currently open in chat.
      if (String(message.senderId) === String(selectedContact?.contact_id)) {
        dispatch(addMessage(message));
      }
    };

    socket.on("new_message", handleNewMessage);

    return () => {
      socket.off("new_message", handleNewMessage);
    };
  }, [dispatch, selectedContact?.contact_id]);

  // Web socket connection maker socket.connect()
  useEffect(() => {
    if (!user?._id) return;

    // Always client makes request for upgrading connection & to disconnect connection.
    // Like Client: I want to disconnect websocket.
    socket.connect();

    // Connection successful
    socket.on("connect", () => {
      console.log("Socket connected:", socket.id);
    });

    // Connection error
    socket.on("connect_error", (err) => {
      console.log("Socket connection error:", err.message);
    });

    // Call back, runs to optimize the bandwidth.
    return () => {
      socket.off("connect");
      socket.off("connect_error");
      socket.disconnect();
    };
  }, [user?._id]);

  // Action notification on the request
  // Listen for connection request updates
  useEffect(() => {
    const handleRequestUpdate = ({ contact_id, action }) => {
      console.log("Connection request updated:", {
        contact_id,
        action,
      });

      if (action === "accepted") {
        dispatch(acceptContact(contact_id));
      }

      if (action === "rejected") {
        dispatch(rejectContact(contact_id));
      }
    };

    socket.on("connection_request_updated", handleRequestUpdate);

    return () => {
      socket.off("connection_request_updated", handleRequestUpdate);
    };
  }, [dispatch]);

  // Logout
  const handleLogout = async () => {
    try {
      const response = await API.post("/auth/logout");

      if (response.data.success) {
        navigate("/", { replace: true });
      }
    } catch (err) {
      console.log(err.response?.data?.message || err.message);
    }
  };

  if (!user) {
    return <p>Loading...</p>;
  }

  return (
    <>
      <div className="px-8 pt-7 pb-8 bg-[#FAF9F7] h-screen w-full flex flex-col overflow-hidden">
        {/* Heading */}
        <div className="flex justify-between items-center text-[#202D28]">
          <h1 className="font-inter font-[650] text-[24px]">keep between</h1>

          <h1 className="font-cormorant italic font-medium text-[20px]">
            Your people, a little closer.
          </h1>

          <div className="flex items-center gap-1.5 font-inter text-[12px]">
            <div className="flex items-center gap-2">
              <p>{user.fullname}</p>
              <img
                src={`data:image/jpeg;base64,${user.photo}`}
                alt="man"
                className="w-9 h-9 rounded-full object-cover"
              />
            </div>

            <div className="bg-red-500 flex py-1.5 px-1 border-none rounded-sm">
              <button className="text-white" onClick={handleLogout}>
                <LogOut strokeWidth={1.5} size={18} />
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-1 min-h-0 overflow-hidden border-[1.5px] border-[#E1E3DB] mt-4 rounded-2xl bg-[#F5F4F1]">
          {/* Sidebar */}
          <Sidebar />

          {/* Chat-Main */}
          <MessageScreen />
        </div>
      </div>
    </>
  );
}

export default ChatPage;
