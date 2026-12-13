import "./pages/SignUp.jsx";
import SignUp from "./pages/SignUp.jsx";
import SignIn from "./pages/SignIn.jsx";
import Verification from "./pages/Verification.jsx";
import ChatScreen from "./pages/ChatPage.jsx";
import { Routes, Route } from "react-router";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
// import { socket } from "./socket/socket.js";
// import { useEffect } from "react";

function App() {
  // useEffect(() => {
  //   socket.on("connect");
  // }, []);

  return (
    <>
      <Routes>
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <SignIn />
            </ProtectedRoute>
          }
        ></Route>
        <Route
          path="/signup"
          element={
            <ProtectedRoute>
              <SignUp />
            </ProtectedRoute>
          }
        ></Route>
        <Route
          path="/verify"
          element={
            <ProtectedRoute>
              <Verification />
            </ProtectedRoute>
          }
        ></Route>
        <Route path="/chat" element={<ChatScreen />}></Route>
      </Routes>
    </>
  );
}

export default App;
