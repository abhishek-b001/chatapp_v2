import Sidebar from "../components/ChatPage/Leftside/Sidebar.jsx";
import MessageScreen from "../components/ChatPage/Rightside/MessageScreen.jsx";
import { LogOut } from "lucide-react";

import { useNavigate } from "react-router";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setMyself } from "../redux/slices/chatSlice.js";
import { setContacts } from "../redux/slices/contactSlice.js";
import API from "../api/axios.js";

function ChatPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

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

  // Taking user Details
  const user = useSelector((state) => {
    return state.chatAction.myProfile;
  });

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
