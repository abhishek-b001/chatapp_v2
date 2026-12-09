import { Link, useNavigate } from "react-router";
import Design from "../components/Design";
import { useState } from "react";
import API from "../api/axios.js";

function SignIn() {
  const [phone, setPhone] = useState("");
  const [callingCode, setCallingCode] = useState("+91");
  const navigate = useNavigate();
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    const allNumber = callingCode + phone;
    try {
      const response = await API.post("/auth/signin", {
        phonenumber: allNumber,
      });

      if (response.data.success) {
        console.log(response.data);

        navigate("/verify", {
          state: {
            authType: "login",
            phonenumber: allNumber,
            expiresAt: response.data.expiresAt,
            remainingResends: response.data.remainingResends,
          },
        });
      } else {
        throw new Error(response.data.message);
      }
    } catch (err) {
      console.log("Signin error:", err.message);

      if (err.response?.status === 429 && err.response.data.expiresAt) {
        navigate("/verify", {
          state: {
            authType: "login",
            phonenumber: allNumber,
            expiresAt: err.response.data.expiresAt,
            remainingResends: err.response.data.remainingResends,
          },
        });

        return;
      }

      setError(
        err.response?.data?.message ||
          err.message ||
          "Something went wrong. Please try again.",
      );
    }
  };

  const handleChange = (event) => {
    const a = event.target.value;
    setPhone(a);
  };

  return (
    <>
      <div className="grid grid-cols-2 h-screen">
        <div className="bg-[#F5F4F1] h-full flex items-center justify-center">
          <div>
            <h1 className="text-[37px] font-bold text-[#171A24] font-bricolage">
              Welcome back.
            </h1>

            <p className="text-[#626776] text-[15px] font-medium mt-1 font-hanken">
              Enter your number and we'll send a code.
            </p>

            {/* Error message */}
            {error && (
              <div className="bg-red-50 text-red-600 text-[13px] p-2.5 rounded-lg mt-3 font-hanken">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-5 w-100 font-hanken">
              <label
                htmlFor="phone-number"
                className="text-[#171A24] text-[13.5px] font-semibold"
              >
                Phone number
              </label>

              <br />

              <div className="flex gap-2.5 my-2">
                <div className="bg-[#FFFFFF] px-4 py-3.5 rounded-[14px] border border-[#D9D6CF] text-[15.5px] text-[#656A7A]">
                  <select
                    value={callingCode}
                    onChange={(e) => setCallingCode(e.target.value)}
                    name="calling-code"
                    id="calling-code"
                    className="outline-none focus:outline-none focus:ring-0"
                  >
                    <option value="+1">+1</option>
                    <option value="+61">+61</option>
                    <option value="+81">+81</option>
                    <option value="+91">+91</option>
                  </select>
                </div>

                <input
                  value={phone}
                  onChange={handleChange}
                  type="tel"
                  name="phone"
                  id="phone-number"
                  placeholder="98765 43210"
                  className="h-13 w-full rounded-[14px] border border-[#D9D6CF] bg-white px-4 text-[15.5px] text-[#171A24] outline-none focus:border-[#D9D6CF] focus:outline-none focus:ring-0"
                />
              </div>

              <button
                type="submit"
                className="bg-[#4B4FE0] border-[#8185F5] text-[16px] text-[#FFFFFF] font-semibold rounded-xl p-3 my-6 w-full"
              >
                Send code
              </button>
            </form>

            <div>
              <p className="text-center text-[#656A7A] text-[13px] font-medium">
                New?{" "}
                <Link to="/signup" className="text-[#4B4FE0]">
                  Create an account
                </Link>
              </p>
            </div>
          </div>
        </div>

        <div className="bg-[#171A24] h-full">
          <Design />
        </div>
      </div>
    </>
  );
}

export default SignIn;
