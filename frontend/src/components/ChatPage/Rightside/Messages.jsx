import chatImage from "../../../assets/chatimg-1.jpg";

function Messages(){
    return (
        <>
        <div className="flex flex-col flex-1 px-10 py-6 w-full text-[14px]">
            {/* Friend */}
            <div className="self-start max-w-80">
                <div className="bg-[#F0F1EA] px-3 py-2 rounded-xl flex flex-col gap-1">
                    <img src={chatImage} alt="dummy-image" className="rounded-xl"/>
                    <p>I found our Sunday spot. That little cafe on Willow Street.</p>
                </div>
                <p className="mt-1 text-[10px]">9:41 AM</p>
            </div>
            
            {/* Us */}
            <div className="self-end max-w-80">
                <div className="bg-[#315847] px-3 py-2 rounded-xl text-white">
                    <p>Sunday, 10-ish? Coffee's on me.</p>
                </div>
                <p className="mt-1 text-[10px] text-right">9:42 AM</p>
            </div>

            {/* Friend */}
            <div className="self-start max-w-80">
                <div className="bg-[#F0F1EA] px-3 py-2 rounded-xl">
                    <p>It's a date. I'll bring that book i told you about.</p>
                </div>
                <p className="mt-1 text-[10px]">9:44 AM</p>
            </div>

            {/* Us */}
            <div className="self-end max-w-80">
                <div className="bg-[#315847] px-3 py-2 rounded-xl text-white">
                    <p>Good coffee, a good book, and Sold.</p>
                </div>
                <p className="mt-1 text-[10px] text-right">9:45 AM</p>
            </div>
        </div>
        </>
    )
}

export default Messages;