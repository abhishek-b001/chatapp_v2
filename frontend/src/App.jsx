import SignUp from "./pages/SignUp.jsx";
import SignIn from "./pages/SignIn.jsx";
import Verification from "./pages/Verification.jsx";
import ChatScreen from "./pages/ChatPage.jsx";
import NotFound from "./pages/NotFound.jsx";

import { Routes, Route } from "react-router";
import ProtectedRoute from "./components/ProtectedRoute.jsx";

function App() {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <SignIn />
          </ProtectedRoute>
        }
      />

      <Route
        path="/signup"
        element={
          <ProtectedRoute>
            <SignUp />
          </ProtectedRoute>
        }
      />

      <Route
        path="/verify"
        element={
          <ProtectedRoute>
            <Verification />
          </ProtectedRoute>
        }
      />

      <Route path="/chat" element={<ChatScreen />} />

      {/* All undefined URLs */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;
