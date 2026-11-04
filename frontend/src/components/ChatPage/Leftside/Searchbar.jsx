import {Search} from "lucide-react";

function Searchbar(){
    return (
        <>
            <div className="bg-[#FFFFFF] text-[#777E75] p-3 border border-[#E2E1D9] rounded-xl w-full my-5 flex items-center">
                
                <label htmlFor="search">
                    <Search className="w-4 h-4 mr-3"/>
                </label>
                <input type="text" id="search" placeholder="Find someone" className="text-[12px] w-full outline-none"/>
            </div>
        </>
    )
}

export default Searchbar;