import blank from "../../../assets/black.png";

function QuickContacts(){
    return (
        <>
            <div>
                <h1 className="text-[10px]">AROUND NOW</h1>
                <div className="flex items-start gap-4 mt-2 text-[12px]">
                    {/* Leo - Online */}
                    <div className="flex flex-col items-center w-12">
                        <div className="relative w-12 h-12">
                            <img
                                src={blank}
                                alt="Leo"
                                className="w-full h-full rounded-full object-cover"
                            />

                            {/* Online Indicator */}
                            <div className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-[#638D68] border-2 border-white"></div>
                        </div>
                        <h1 className="mt-1 text-center">Leo</h1>
                    </div>

                    {/* Shara - Offline */}
                    <div className="flex flex-col items-center w-12">
                        <div className="relative w-12 h-12">
                            <img
                            src={blank}
                            alt="Shara"
                            className="w-12 h-12 rounded-full object-cover"
                            />
                            <div className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-[#648D63] border-2 border-white hidden"></div>
                        </div>
                        
                        <h1 className="mt-1 text-center">Shara</h1>
                    </div>
                </div>
            </div>
        </>
    )
}

export default QuickContacts;