import {ArrowUp} from "lucide-react";

function TypingBox(){
    return (
        <>
            <div className="px-8 pt-3 pb-4 bg-white rounded-br-2xl">
                <form className="rounded-xl px-2 py-1.5 flex items-center bg-[#F5F4F1] border border-[#E1E3DB]">

                    <input
                        type="text"
                        placeholder="Write to Maya..."
                        className="text-[14px] text-[#202D28] placeholder:text-[#202D28] outline-none flex-1 bg-transparent px-2 py-2"
                    />

                    <button
                        type="submit"
                        className="w-9 h-9 flex items-center justify-center bg-[#315847] text-white rounded-xl hover:bg-[#284B3B] transition-colors"
                    >
                        <ArrowUp size={20} />
                    </button>

                </form>
            </div>
        </>
    )
}

export default TypingBox;