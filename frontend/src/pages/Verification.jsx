import { Link, useNavigate, useLocation } from "react-router";
import { useState, useEffect, useRef } from "react";
// import axios from "axios";
import API from "../api/axios.js";

// Redux
import { useSelector, useDispatch } from "react-redux";
import {
  setPendingForm,
  clearPendingForm,
} from "../redux/slices/pendingFormSlice.js";

// Local
import Design from "../components/Design.jsx";

// const API = import.meta.env.VITE_Server;

function Verification() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const location = useLocation();

  const otpLength = 6;

  const [otp, setOtp] = useState(new Array(otpLength).fill(""));
  const [currentTime, setCurrentTime] = useState(() => {
    return Date.now();
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [remainingResends, setRemainingResends] = useState(
    location.state.remainingResends,
  );
  const [phonenumber, setPhonenumber] = useState("");
  const [expiresAt, setExpiresAt] = useState(null);

  const inputBoxRefs = useRef([]);

  const authType = location.state?.authType;

  const pendingForm = useSelector((store) => {
    return store.pendingForm.data;
  });

  useEffect(() => {
    if (authType !== "login" && authType !== "signup") {
      navigate("/");
    }
  }, [authType, navigate]);

  // Focus first OTP box when page loads
  useEffect(() => {
    const setup = () => {
      setPhonenumber(pendingForm?.phonenumber || location.state?.phonenumber);

      setExpiresAt(pendingForm?.expiresAt || location.state?.expiresAt);
    };

    inputBoxRefs.current[0]?.focus();

    setup();
  }, [
    pendingForm?.phonenumber,
    pendingForm?.expiresAt,
    location.state?.phonenumber,
    location.state?.expiresAt,
  ]);

  // OTP countdown
  useEffect(() => {
    if (!expiresAt) return;
    const timer = setInterval(() => {
      setCurrentTime(Date.now());
    }, 1000);

    return () => clearInterval(timer);
  }, [expiresAt]);

  const timeLeft = expiresAt
    ? Math.max(0, new Date(expiresAt).getTime() - currentTime)
    : 0;

  useEffect(() => {
    if (remainingResends === 0 && timeLeft <= 0) {
      navigate("/");
    }
  }, [remainingResends, timeLeft, navigate]);

  // Format countdown into seconds
  const seconds = Math.floor((timeLeft % 60000) / 1000);
  const formattedTime = `${String(seconds).padStart(2, "0")}`;

  // OTP entering
  const handleChange = (e, index) => {
    const val = e.target.value;

    //  Not allowed:
    // - More than one digit (e.g. `"12"`)
    // - Letters (e.g. `"a"`)
    // - Special characters (e.g. `"@"`, `"-"`)

    if (!/^\d?$/.test(val)) {
      return;
    }
    setError("");

    //making otp, by positioning values. eg. when changing at 2nd index, then it updates Otp value at that index.
    const newOtp = [...otp];
    newOtp[index] = val;

    setOtp(newOtp);

    // Move to next box
    if (val && index < otpLength - 1) {
      inputBoxRefs.current[index + 1]?.focus();
    }
  };

  // Backspace functionality
  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && index > 0 && !otp[index]) {
      inputBoxRefs.current[index - 1]?.focus();
    }
  };

  // Verify OTP
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    // Check whether all OTP boxes are filled
    for (let i = 0; i < otpLength; i++) {
      if (!otp[i]) {
        setError("Please enter the complete 6-digit OTP.");
        inputBoxRefs.current[i]?.focus();
        return;
      }
    }

    // otp array -> string
    const otpString = otp.join("");
    try {
      setLoading(true);

      if (authType == "login") {
        const response = await API.post("/auth/signin-verify-otp", {
          phonenumber,
          otp: otpString,
        });

        if (response.data.success) {
          dispatch(clearPendingForm());
          navigate("/chat");
        } else {
          throw new Error("Invalid OTP");
        }
      } else if (authType == "signup") {
        const response = await API.post("/auth/verify/", {
          phonenumber,
          otp: otpString,
        });
        if (response.data.success) {
          dispatch(clearPendingForm());
          navigate("/chat");
        } else {
          throw new Error("Invalid OTP");
        }
      }
    } catch (err) {
      console.log("Verification error:", err.response?.data || err);
      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          err.message ||
          "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  // Resend OTP
  const handleResend = async () => {
    setError("");
    if (timeLeft > 0) {
      return;
    }
    try {
      setResending(true);

      if (authType == "login") {
        const response = await API.post(`/auth/signin-resend-otp`, {
          phonenumber,
        });

        if (response.data.success) {
          setExpiresAt(response.data.expiresAt);

          // Clear old OTP digits
          setOtp(new Array(otpLength).fill(""));

          // Update remaining 'resend-otp' calls available
          if (response.data.remainingResends !== undefined) {
            setRemainingResends(response.data.remainingResends);
          }

          // Focus first box again
          inputBoxRefs.current[0]?.focus();
        }
      } else if (authType == "signup") {
        const response = await API.post("/auth/resend-otp/", {
          phonenumber,
        });

        if (response.data.success) {
          // Update form with the new expiry time
          setExpiresAt(response.data.expiresAt);
          dispatch(
            setPendingForm({
              ...pendingForm,
              expiresAt: response.data.expiresAt,
            }),
          );

          // Clear old OTP digits
          setOtp(new Array(otpLength).fill(""));

          // Update remaining 'resend-otp' calls available
          if (response.data.remainingResends !== undefined) {
            setRemainingResends(response.data.remainingResends);
          }

          // Focus first box again
          inputBoxRefs.current[0]?.focus();
        }
      }
    } catch (err) {
      console.log("Resend OTP error:", err.response?.data || err);
      if (err.response?.data?.expiresAt) {
        setExpiresAt(err.response.data.expiresAt);
        setCurrentTime(Date.now());

        if (err.response.data.remainingResends !== undefined) {
          setRemainingResends(err.response.data.remainingResends);
        }
      }
      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Unable to resend OTP. Please try again.",
      );
    } finally {
      setResending(false);
    }
  };

  return (
    <>
      <div className="grid grid-cols-2 h-screen">
        <div className="bg-[#F5F4F1] flex flex-col justify-center items-center">
          <div className="w-90 flex flex-col">
            {/* OTP heading */}
            <div>
              <h1 className="text-[35px] font-bold text-[#171A24] font-bricolage">
                Check your phone.
              </h1>
              <p className="text-[#626776] text-[13.5px] font-[450] mt-0.7 font-hanken">
                We sent a 6-digit code to
              </p>
              <p className="text-[#171A24] text-[15px] font-semibold my-1 font-hanken">
                {phonenumber || location.state?.phonenumber}
                <Link
                  to="/"
                  className="text-[#4B4FE0] text-[12px] ml-1 font-medium"
                >
                  Change
                </Link>
              </p>
            </div>

            {/* Error message */}
            {error && (
              <div className="bg-red-50 text-red-600 text-[13px] p-2.5 rounded-lg mt-3 font-hanken">
                {error}
              </div>
            )}

            {/* OTP boxes */}
            <form onSubmit={handleSubmit} className="my-5">
              <div className="grid grid-cols-6 gap-2 font-bold text-2xl text-[#171A24] font-bricolage">
                {otp.map((value, index) => {
                  return (
                    <input
                      key={index}
                      ref={(element) => {
                        inputBoxRefs.current[index] = element;
                      }}
                      value={value}
                      onKeyDown={(e) => {
                        handleKeyDown(e, index);
                      }}
                      type="text"
                      inputMode="numeric"
                      onChange={(e) => {
                        handleChange(e, index);
                      }}
                      maxLength={1}
                      className="input-code-box"
                      disabled={loading}
                    />
                  );
                })}
              </div>

              {/* Countdown and resend */}
              <div className="flex items-center justify-between my-3 font-hanken text-[12.5px]">
                <p className="text-[#626776] font-[450]">
                  {timeLeft > 0
                    ? `Resend code in ${formattedTime}`
                    : "Didn't receive the code?"}
                </p>

                <button
                  type="button"
                  onClick={handleResend}
                  disabled={timeLeft > 0 || resending || remainingResends === 0}
                  className={`font-semibold ${
                    timeLeft > 0 || resending || remainingResends === 0
                      ? "text-gray-400 cursor-not-allowed"
                      : "text-[#4B4FE0]"
                  }`}
                >
                  {resending ? "Sending..." : "Resend OTP"}
                </button>
              </div>

              {/* Remaining resends */}
              <p className="text-[#656A7A] text-[11px] font-hanken mb-2">
                {remainingResends === 0 ? "Last" : remainingResends} resend
                attempts remaining.
              </p>
              {/* Verify button */}
              <button
                type="submit"
                disabled={loading || timeLeft <= 0}
                className="w-full bg-[#4B4FE0] text-white font-semibold font-hanken text-[14px] p-3 my-1.5 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? "Verifying..." : "Verify and continue"}
              </button>
            </form>

            <Link
              to="/"
              className="self-center text-[#4B4FE0] font-semibold font-hanken text-[13px]"
            >
              Back
            </Link>
          </div>
        </div>

        <div className="bg-[#171A24]">
          <Design />
        </div>
      </div>
    </>
  );
}

export default Verification;
