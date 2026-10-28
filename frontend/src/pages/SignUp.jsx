import {Link} from "react-router";
import Design from "../components/Design.jsx";

function SignUp() {
  return (
    <>
      <div className="grid grid-cols-2 h-screen">
        <div className="bg-[#F5F4F1]">
          <div className="flex flex-col justify-center items-center w-full h-full">
            <div>
              <h1 className="text-[35px] font-bold text-[#171A24] font-bricolage">Create your account.</h1>
              <p className="text-[#626776] text-[15px] font-[450] mt-1 font-hanken">Tell us a little about you.</p>

              <div className="mt-6 font-hanken">
                <form className="flex flex-col justify-center gap-2 w-100">

                  {/* File Upload */}
                  <div className="mb-2 flex items-center gap-4.5">
                    <label
                      htmlFor="profilePhoto"
                      className="flex h-15 w-15 shrink-0 cursor-pointer
                        items-center justify-center rounded-full border border-dashed
                        border-[#D9D6CF] bg-[#FFFFFF] text-[#626776]"
                    >
                      <img src="icons\ph-camera.svg" alt="upload-icon" className="size-5" />

                      <input
                        type="file"
                        id="profilePhoto"
                        className="hidden"
                      />
                    </label>

                    <div className="flex flex-col gap-1">
                      <p className="text-[13.5px] font-semibold text-[#171A24]">
                        Profile photo
                      </p>
                      <p className="text-[13.5px] font-[450] text-[#656A7A]">
                        Optional. You can add one later.
                      </p>
                    </div>
                  </div>

                  {/* Full Name */}
                  <div>
                    <label htmlFor="full-name" className="text-[#171A24] text-[13.5px] font-semibold">
                      Fullname
                    </label>
                    <br />
                    <input type="text" placeholder="Nora Lindqvist" id="full-name" name="full-name" className="bg-[#FFFFFF] px-4 mt-2.5 py-3.5 w-full rounded-[14px] border border-[#D9D6CF] text-[#656A7A] text-[15.5px] outline-none focus:border-[#D9D6CF] focus:outline-none focus:ring-0" />
                  </div>

                  {/* User Name */}
                  <div>
                    <label htmlFor="user-name" className="text-[#171A24] text-[13.5px] font-semibold">
                      Username
                    </label>
                    <input type="text" placeholder="noralindqvist" id="user-name" name="user-name" className="bg-[#FFFFFF] px-4 mt-2.5 py-3.5 w-full rounded-[14px] border border-[#D9D6CF] text-[#656A7A] text-[15.5px] outline-none focus:border-[#D9D6CF] focus:outline-none focus:ring-0" />
                  </div>

                  {/* About */}
                  <div>
                    <label htmlFor="about" className="text-[#171A24] text-[13.5px] font-semibold">
                      About (optional)
                    </label>
                    <input type="text" placeholder="Architect. Mostly sketching." id="about" name="about" className="bg-[#FFFFFF] px-4 mt-2.5 py-3.5 w-full rounded-[14px] border border-[#D9D6CF] text-[#656A7A] text-[15.5px] outline-none focus:border-[#D9D6CF] focus:outline-none focus:ring-0" />
                  </div>

                  {/* Phone Number */}
                  <div>
                    <label htmlFor="phone-number" className="text-[#171A24] text-[13.5px] font-semibold">
                      Phone number
                    </label>
                    <br />
                    <div className="flex gap-2.5 mt-2">
                      <div className="bg-[#FFFFFF] px-4 py-3.5 rounded-[14px] border border-[#D9D6CF] text-[15.5px] text-[#656A7A]">
                        <select name="calling-code" id="calling-code" className=" outline-none focus:outline-none focus:ring-0">
                          <option value="+1">+1</option>
                          <option value="+61">+61</option>
                          <option value="+81">+81</option>
                          <option value="+91">+91</option>
                        </select>
                      </div>
                      <input type="tel" name="phone" id="phone-number" placeholder="98765 43210" className="h-13 w-full rounded-[14px] border border-[#D9D6CF] bg-white px-4 text-[15.5px] text-[#171A24] outline-none focus:border-[#D9D6CF] focus:outline-none focus:ring-0" />
                    </div>
                  </div>

                  <p className="text-[#656A7A] text-[11.5px] font-medium">We'll text you a 6-digit code.</p>

                  <button className="bg-[#4B4FE0] border-[#8185F5] text-[16px] text-[#FFFFFF] font-semibold rounded-xl p-3 my-5">Send verification code</button>
                </form>
              </div>


              <div>
                <p className="text-center text-[#656A7A] text-[13px] font-medium">Already have an account? <Link to="/" className="text-[#4B4FE0]">Sign in</Link></p>
              </div>

            </div>

          </div>
        </div>
        <div className="bg-[#171A24]">
          <Design></Design>
        </div>
      </div>
    </>
  )
}

export default SignUp;