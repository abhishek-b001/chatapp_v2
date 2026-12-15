import { useNavigate } from "react-router";
import { ArrowLeft } from "lucide-react";

function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="h-screen flex flex-col items-center justify-center bg-[#F8FAF7]">
      <h1 className="text-[40px] font-bold text-[#4B4FE0]">404</h1>

      <h2 className="text-2xl font-semibold mt-4">Page Not Found</h2>

      <p className="text-gray-500 mt-2">
        The page you're looking for doesn't exist.
      </p>

      <button
        onClick={() => navigate("/")}
        className="mt-6 flex items-center gap-2 px-5 py-2 rounded-lg bg-[#4B4FE0] border-[#8185F5] text-[16px] text-[#FFFFFF]"
      >
        <ArrowLeft size={18} />
        Back to Home
      </button>
    </div>
  );
}

export default NotFound;
