import avatar1 from "../assets/avatar-dummy.jpg";
import Sidebar from "../components/ChatPage/Leftside/Sidebar.jsx";
import MessageScreen from "../components/ChatPage/Rightside/MessageScreen.jsx";
import { LogOut } from "lucide-react";

import { useNavigate } from "react-router";
import { useEffect, useState } from "react";
import API from "../api/axios.js";

function ChatPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  // Check user session
  useEffect(() => {
    const checkSession = async () => {
      try {
        const response = await API.get("/auth/me");

        if (response.data.success) {
          setUser(response.data.user);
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
  }, [navigate]);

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
      <div className="px-8 pt-7 pb-8 bg-[#FAF9F7] h-screen w-full flex flex-col">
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
                src={avatar1}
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

        <div className="flex flex-1 border-[1.5px] border-[#E1E3DB] mt-4 rounded-2xl bg-[#F5F4F1]">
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
