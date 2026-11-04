import blank from "../../../assets/black.png";
import Messages from "./Messages.jsx";
import TypingBox from "./TypingBox.jsx";

function MessageScreen(){
    return(
        <>
            <main className="flex flex-col flex-1 font-inter bg-[#FFFFFF] text-[#202D28] rounded-r-2xl">

                {/* Header */}
                <div className=" justify-self-start flex items-center justify-between border-b-[1.5px] border-[#E1E3DB] p-4">

                    {/* Left: Avatar and user details */}
                    <div className="flex items-center gap-3">
                        <div className="relative w-12 h-12 shrink-0">
                        <img
                            src={blank}
                            alt="Maya Chen"
                            className="w-full h-full rounded-full object-cover"
                        />

                        {/* Online indicator */}
                        <div className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-[#638D68] border-2 border-white"></div>
                        </div>

                        <div className="flex flex-col">
                            <h1 className="text-[16px] font-semibold">Maya Chen</h1>
                            <p className="text-[11px] text-gray-500">Online now</p>
                        </div>
                    </div>

                    {/* Right: Conversation label */}
                    <div className="flex items-center">
                        <h1 className="text-[18px] font-cormorant italic text-gray-500">Just the two of you.</h1>
                    </div>

                </div>

                {/* Chat messages */}
                <Messages />

                {/* Message Composer: Input box + Send button */}
                <TypingBox />

            </main>
        </>
    )
}

export default MessageScreen;
