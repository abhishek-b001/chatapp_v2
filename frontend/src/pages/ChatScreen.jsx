import avatar1 from "../assets/avatar-dummy.jpg";
import {Search, ArrowUp} from "lucide-react";
// import avatar2 from "../assets/avatar-1.webp";
// import avatar3 from "../assets/avatar-2.png";
import blank from "../assets/black.png";
import chatImage from "../assets/chatimg-1.jpg";

function ChatScreen(){
    return (
        <>
        <div className="p-5 bg-[#F5F4EF] h-screen w-full flex flex-col">

            {/* Heading */}
            <div className="flex justify-between items-center">
                <h1>Keep Between</h1>
                <h1>Your people, a little closer.</h1>
                <div className="flex items-center gap-1.5">
                    <p>Alex Morgan</p>
                    <img src={avatar1} alt="man" className="w-9 h-9 rounded-full"/>
                </div>
            </div>
            

            
            <div className="flex flex-1 border border-[#E2E1D9] mt-4 rounded-2xl">

                {/* Sidebar */}
                <aside className="p-4 w-1/4 max-w-90 min-w-70 border-r border-[#E2E1D9] bg-[#ebe4e421] rounded-tl-2xl">
                    <h1 className="text-2xl my-3">Conversations</h1>

                    {/* Search bar */}
                    <div className="bg-white p-3 border border-[#E2E1D9] rounded-xl w-full my-5 flex items-center">
                        
                        <label htmlFor="search">
                            <Search className="w-4 h-4 mr-3"/>
                        </label>
                        <input type="text" id="search" placeholder="Find someone" className="text-[14px] w-full outline-none"/>
                    </div>

                    {/* Most Chat contacts */}
                    <div>
                        <h1 className="text-[12px]">AROUND NOW</h1>
                        <div className="flex items-start gap-4 mt-2 text-[12px]">
                            {/* Leo - Online */}
                            <div className="flex flex-col items-center w-12">
                                <div className="relative w-12 h-12">
                                <img
                                    src={blank}
                                    alt="Leo"
                                    className="w-full h-full rounded-full border border-cyan-400 object-cover"
                                />
                                <div className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-[#648D63] border-2 border-white"></div>
                                </div>
                                <h1 className="mt-1 text-center">Leo</h1>
                            </div>

                            {/* Shara - Offline */}
                            <div className="flex flex-col items-center w-12">
                                <div className="relative w-12 h-12">
                                    <img
                                    src={blank}
                                    alt="Shara"
                                    className="w-12 h-12 rounded-full border border-cyan-400 object-cover"
                                    />
                                    <div className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-[#648D63] border-2 border-white hidden"></div>
                                </div>
                                
                                <h1 className="mt-1 text-center">Shara</h1>
                            </div>
                        </div>
                    </div>

                    {/* All Contacts */}
                    <div className="mt-5">
                        <h1 className="text-[12px]">RECENT</h1>

                        <div className="mt-2.5">
                            {/* Contact[0] */}
                            <div className="p-3 bg-[#E7EDE3] rounded-xl flex items-center gap-2.5 mb-2">
                                {/* Contact[0] */}
                                <div className="relative w-12 h-12">
                                    {/* Logo */}
                                    <img src={blank} alt="Leo" className="w-full h-full rounded-full border border-cyan-400 object-cover" />
                                    {/* Online */}
                                    <div className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-[#648D63] border-2 border-white"></div>
                                </div>

                                <div className="flex flex-col flex-1 gap-1">
                                    <h1 className="text-[13.5px] font-bold">Maya Chen</h1>
                                    <p className="text-[10px] font-bold">You: Good coffee, a good book...</p>
                                </div>

                                <div className="flex flex-col justify-start h-full w-10 text-[10px]">
                                    <h1>9:45 AM</h1>
                                    <div></div>
                                </div>
                            </div>

                            {/* Contact[1] */}
                            <div className="p-3 bg-transparent rounded-xl flex items-center gap-2.5 mb-2">
                                <div className="relative w-12 h-12">
                                    {/* Logo */}
                                    <img src={blank} alt="Leo" className="w-full h-full rounded-full border border-cyan-400 object-cover" />
                                    {/* Online */}
                                    <div className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-[#648D63] border-2 border-white"></div>
                                </div>

                                <div className="flex flex-col flex-1 gap-1">
                                    <h1 className="text-[13.5px] font-bold">Maya Chen</h1>
                                    <p className="text-[10px] font-bold">You: Good coffee, a good book...</p>
                                </div>

                                <div className="w-10 text-[10px]">
                                    <h1>9:45 AM</h1>
                                </div>
                            </div>
                        </div>
                    </div>
                </aside>


                {/* Chat-Main */}
                <main className="flex flex-col flex-1">
                    {/* Conversation or chatting */}

                    {/* Header */}
                    <div className=" justify-self-start flex items-center justify-between border-b border-[#E2E1D9] p-4">

                        {/* Left: Avatar and user details */}
                        <div className="flex items-center gap-3">
                            <div className="relative w-12 h-12 shrink-0">
                            <img
                                src={blank}
                                alt="Maya Chen"
                                className="w-full h-full rounded-full border border-cyan-400 object-cover"
                            />

                            {/* Online indicator */}
                            <div className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-[#648D63] border-2 border-white"></div>
                            </div>

                            <div className="flex flex-col gap-0.5">
                            <h1 className="text-[14.5px] font-bold">Maya Chen</h1>
                            <p className="text-[10px] text-gray-500">Online now</p>
                            </div>
                        </div>

                        {/* Right: Conversation label */}
                        <div className="flex items-center">
                            <h1 className="text-xs text-gray-500">Just the two of you.</h1>
                        </div>

                    </div>

                    {/* Chat messages */}
                    <div className="flex flex-col flex-1 px-5 w-full gap-4 text-[14px] border-b border-[#E2E1D9]">


                        <div className="self-start max-w-80">
                            <div className="bg-gray-200 p-2 rounded-xl">
                                <img src={chatImage} alt="dummy-image" className=" rounded-xl"/>
                                <p>I found our Sunday spot. That little cafe on Willow Street.</p>
                            </div>
                            <p className="mt-1 text-[10px]">9:41 AM</p>
                        </div>
                        

                        <div className="self-end max-w-80">
                            <div className="bg-gray-200 p-2 rounded-xl">
                                <p>Sunday, 10-ish? Coffee's on me.</p>
                            </div>
                            <p className="mt-1 text-[10px] text-right">9:42 AM</p>
                        </div>

                        <div className="self-start max-w-80">
                            <div className="bg-gray-200 p-2 rounded-xl">
                                <p>It's a date. I'll bring that book i told you about.</p>
                            </div>
                            <p className="mt-1 text-[10px]">9:44 AM</p>
                        </div>
                        
                        <div className="self-end max-w-80">
                            <div className="bg-gray-200 p-2 rounded-xl">
                                <p>Good coffee, a good book, and Sold.</p>
                            </div>
                            <p className="mt-1 text-[10px] text-right">9:45 AM</p>
                        </div>
                    </div>

                    {/* Message Composer: Input box + Send button */}
                    <div className="justify-self-end px-5 py-3">
                        <form className="bg-amber-50 rounded-xl p-2 flex items-center">
                            <input type="text" placeholder="Write to Maya..." className="outline-none flex-1 p-2"/>
                            <button type="submit">
                                <ArrowUp className="w-10 h-10 bg-green-950 p-2 text-white rounded-lg"/>
                            </button>
                        </form>

                    </div>
                    
                </main>
            </div>
        </div>
        </>
    )
}

export default ChatScreen;