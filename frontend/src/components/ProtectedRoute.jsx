import { useEffect } from "react";
import API from "../api/axios";
import { useNavigate } from "react-router";

function ProtectedRoute({ children }) {
  const navigate = useNavigate();

  useEffect(() => {
    const checkUrl = async () => {
      try {
        const response = await API.get("/auth/me");

        const { success } = response.data;

        // If logged in
        if (success) {
          navigate("/chat");
          return null;
        }
      } catch (err) {
        // If user not logged in & trying to access /chat.
        if (err.response?.status === 401) {
          console.log(
            err.response.data.message || err.message || "Something went wrong.",
          );
        }
      }
    };

    checkUrl();
  }, [navigate]);

  return children;
}

export default ProtectedRoute;
