import blank from "../../../assets/black.png";

function Contacts(){
    return (
        <>
            <div className="mt-5">
                {/* Title */}
                <h1 className="text-[10px]">RECENT</h1>
                
                {/* List */}
                <div className="mt-2.5">
                    {/* Contact[0] */}
                    <div className="p-3 bg-[#E7EDE3] rounded-xl flex items-center gap-2.5 mb-2">
                        <div className="relative w-12 h-12">
                            {/* Logo */}
                            <img src={blank} alt="Leo" className="w-full h-full rounded-full object-cover" />
                            {/* Online Indicator*/}
                            <div className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-[#638D68] border-2 border-white"></div>
                        </div>

                        <div className="flex flex-col flex-1 gap-1">
                            <h1 className="text-[14px] font-semibold">Maya Chen</h1>
                            <p className="text-[11px] font-normal text-[#777E75]">You: Good coffee, a good book...</p>
                        </div>

                        <div className="w-10 text-[9px]">
                            <h1>9:45 AM</h1>
                        </div>
                    </div>

                    {/* Contact[1] */}
                    <div className="p-3 rounded-xl flex items-center gap-2.5 mb-2">
                        <div className="relative w-12 h-12">
                            {/* Logo */}
                            <img src={blank} alt="Leo" className="w-full h-full rounded-full object-cover" />
                            {/* Online */}
                            <div className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-[#638D68] border-2 border-white"></div>
                        </div>

                        <div className="flex flex-col flex-1 gap-1">
                            <h1 className="text-[14px] font-semibold">Maya Chen</h1>
                            <p className="text-[11px] font-normal text-[#777E75]">You: Good coffee, a good book...</p>
                        </div>

                        <div className="w-10 text-[9px]">
                            <h1>9:45 AM</h1>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}

export default Contacts;