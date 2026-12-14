import { Link, useNavigate } from "react-router";
import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";

import Design from "../components/Design.jsx";
import API from "../api/axios.js";
import { setPendingForm } from "../redux/slices/pendingFormSlice.js";
import Loader from "../components/Loader.jsx";

function SignUp() {
  const [photoImage, setPhotoImage] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);

  const [fullName, setFullName] = useState("");
  const [userName, setUserName] = useState("");
  const [aboutInfo, setAboutInfo] = useState("");
  const [email, setEmail] = useState("");

  const [error, setError] = useState([]);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const dispatch = useDispatch();

  // Clean up preview URL
  useEffect(() => {
    return () => {
      if (photoPreview) {
        URL.revokeObjectURL(photoPreview);
      }
    };
  }, [photoPreview]);

  // Select photo
  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError(["Please select a valid image."]);
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError(["Image size must be less than 5MB."]);
      e.target.value = "";
      return;
    }

    setError([]);
    setPhotoImage(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  // Submit signup
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    setError([]);
    setLoading(true);

    const formData = new FormData();

    if (photoImage) {
      formData.append("photo", photoImage);
    }

    formData.append("fullname", fullName.trim());
    formData.append("username", userName.trim());
    formData.append("about", aboutInfo.trim());
    formData.append("email", email.trim().toLowerCase());

    try {
      const { data } = await API.post("/auth/signup", formData);

      if (!data.success) {
        setError([data.message || "Signup failed."]);
        return;
      }

      dispatch(
        setPendingForm({
          ...data.data,
          expiresAt: data.expiresAt,
        }),
      );

      navigate("/verify", {
        state: {
          authType: "signup",
          email: email.trim().toLowerCase(),
          expiresAt: data.expiresAt,
          remainingResends: data.remainingResends,
        },
      });
    } catch (err) {
      const serverError = err.response?.data?.error;
      const serverMessage = err.response?.data?.message;

      setError(
        Array.isArray(serverError)
          ? serverError
          : [
              serverMessage ||
                serverError ||
                "Something went wrong. Please try again.",
            ],
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-2 h-screen">
      <div className="bg-[#F5F4F1]">
        <div className="flex flex-col justify-center items-center w-full h-full">
          {loading ? (
            <div>
              <h1 className="text-[35px] font-bold text-[#171A24] font-bricolage">
                Creating your account.
              </h1>
              <Loader />
            </div>
          ) : (
            <div>
              <h1 className="text-[35px] font-bold text-[#171A24] font-bricolage">
                Create your account.
              </h1>

              <p className="text-[#626776] text-[15px] font-[450] mt-1 font-hanken">
                Tell us a little about you.
              </p>

              <div className="mt-6 font-hanken">
                <form
                  onSubmit={handleSubmit}
                  className="flex flex-col justify-center gap-2 w-100"
                >
                  {error.length > 0 && (
                    <div className="bg-black text-red-500 text-sm p-2 rounded-lg">
                      {error.map((err, index) => (
                        <p key={index}>{err}</p>
                      ))}
                    </div>
                  )}

                  {/* Profile photo */}
                  <div className="mb-2 flex items-center gap-4.5">
                    <label
                      htmlFor="profilePhoto"
                      className="flex h-15 w-15 shrink-0 cursor-pointer
                      items-center justify-center rounded-full border border-dashed
                      border-[#D9D6CF] bg-white overflow-hidden"
                    >
                      {photoPreview ? (
                        <img
                          src={photoPreview}
                          alt="Profile preview"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <img
                          src="icons/ph-camera.svg"
                          alt="Upload"
                          className="size-5"
                        />
                      )}

                      <input
                        type="file"
                        id="profilePhoto"
                        name="photo"
                        accept="image/*"
                        className="hidden"
                        onChange={handlePhotoChange}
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

                  {/* Full name */}
                  <div>
                    <label
                      htmlFor="full-name"
                      className="text-[#171A24] text-[13.5px] font-semibold"
                    >
                      Fullname
                    </label>

                    <input
                      required
                      type="text"
                      id="full-name"
                      placeholder="Nora Lindqvist"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="bg-white px-4 mt-2.5 py-3.5 w-full rounded-[14px] border border-[#D9D6CF] text-[#656A7A] text-[15.5px] outline-none"
                    />
                  </div>

                  {/* Username */}
                  <div>
                    <label
                      htmlFor="user-name"
                      className="text-[#171A24] text-[13.5px] font-semibold"
                    >
                      Username
                    </label>

                    <input
                      required
                      type="text"
                      id="user-name"
                      placeholder="noralindqvist"
                      value={userName}
                      onChange={(e) => setUserName(e.target.value)}
                      className="bg-white px-4 mt-2.5 py-3.5 w-full rounded-[14px] border border-[#D9D6CF] text-[#656A7A] text-[15.5px] outline-none"
                    />
                  </div>

                  {/* About */}
                  <div>
                    <label
                      htmlFor="about"
                      className="text-[#171A24] text-[13.5px] font-semibold"
                    >
                      About
                    </label>

                    <input
                      type="text"
                      id="about"
                      placeholder="Architect. Mostly sketching."
                      value={aboutInfo}
                      onChange={(e) => setAboutInfo(e.target.value)}
                      className="bg-white px-4 mt-2.5 py-3.5 w-full rounded-[14px] border border-[#D9D6CF] text-[#656A7A] text-[15.5px] outline-none"
                    />
                  </div>

                  {/* Email */}
                  <div>
                    <label
                      htmlFor="email"
                      className="text-[#171A24] text-[13.5px] font-semibold"
                    >
                      Email Id
                    </label>

                    <input
                      required
                      type="email"
                      id="email"
                      placeholder="abc@company.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="bg-white px-4 mt-2.5 py-3.5 w-full rounded-[14px] border border-[#D9D6CF] text-[#656A7A] text-[15.5px] outline-none"
                    />
                  </div>

                  <p className="text-[#656A7A] text-[13px] font-medium">
                    We'll send you a 6-digit code.
                  </p>

                  <button
                    type="submit"
                    disabled={loading}
                    className="bg-[#4B4FE0] border-[#8185F5] text-[16px] text-white font-semibold rounded-xl p-3 my-5 cursor-pointer disabled:opacity-50"
                  >
                    Send verification code
                  </button>
                </form>
              </div>

              <div>
                <p className="text-center text-[#656A7A] text-[13px] font-medium">
                  Already have an account?{" "}
                  <Link to="/" className="text-[#4B4FE0]">
                    Sign in
                  </Link>
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="bg-[#171A24]">
        <Design />
      </div>
    </div>
  );
}

export default SignUp;
