import { Link } from "react-router";
import Design from "../components/Design.jsx";

function Verification(){

    return (
        <>
        <div className="grid grid-cols-2 h-screen">
            <div className="bg-[#F5F4F1] flex flex-col justify-center items-center">
                <div className="w-90 flex flex-col">
                    <div>
                        <h1 className="text-[35px] font-bold text-[#171A24] font-bricolage">Check your phone.</h1>
                        <p className="text-[#626776] text-[13.5px] font-[450] mt-0.7 font-hanken">We sent a 6-digit code to</p>
                        <p className="text-[#171A24] text-[15px] font-semibold my-1 font-hanken">+91 98765 43210 <Link to="/"className="text-[#4B4FE0] text-[12px] ml-1 font-medium">Change</Link></p>        
                    </div>
                    <form className="my-5">
                        <div className="grid grid-cols-6  gap-2 font-bold text-2xl text-[#171A24] font-bricolage">

                            <input type="text" maxLength={1} className="input-code-box"/>
                            <input type="text" maxLength={1} className="input-code-box"/>
                            <input type="text" maxLength={1} className="input-code-box"/>
                            <input type="text" maxLength={1} className="input-code-box"/>
                            <input type="text" maxLength={1} className="input-code-box"/>
                            <input type="text" maxLength={1} className="input-code-box"/>
                        </div>

                        <p className="text-[#626776] text-[12.5px] font-[450] my-2.5 font-hanken">Didn't get it? You can resend in 0:24.</p>

                        <button className="w-full bg-[#4B4FE0] text-white font-semibold font-hanken text-[14px] p-3 my-1.5 rounded-xl">Verify and continue</button>
                    </form>

                    <Link to="/" className="self-center text-[#4B4FE0] font-semibold font-hanken text-[13px]">Back</Link>
                </div>
            </div>

            <div className="bg-[#171A24]">
                <Design></Design>
            </div>
        </div>
         
        </>
    )
}

export default Verification;