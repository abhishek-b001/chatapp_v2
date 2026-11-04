import avatar1 from "../assets/avatar-dummy.jpg";
import Sidebar from "../components/ChatPage/Leftside/Sidebar.jsx";
import MessageScreen from "../components/ChatPage/Rightside/MessageScreen.jsx";

function ChatPage(){
    return (
        <>
        <div className="px-8 pt-7 pb-8 bg-[#FAF9F7] h-screen w-full flex flex-col">

            {/* Heading */}
            <div className="flex justify-between items-center text-[#202D28]">
                <h1 className="font-inter font-[650] text-[24px] ">keep between</h1>
                <h1 className="font-cormorant italic font-medium text-[20px]">Your people, a little closer.</h1>
                <div className="flex items-center gap-1.5 font-inter text-[12px]">
                    <p>Alex Morgan</p>
                    <img src={avatar1} alt="man" className="w-9 h-9 rounded-full object-cover"/>
                </div>
            </div>
            
            <div className="flex flex-1 border-[1.5px] border-[#E1E3DB] mt-4 rounded-2xl bg-[#F5F4F1]">

                {/* Sidebar */}
                <Sidebar/>

                {/* Chat-Main */}
                <MessageScreen />
            </div>
        </div>
        </>
    )
}

export default ChatPage;