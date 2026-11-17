import "./pages/SignUp.jsx";
import SignUp from "./pages/SignUp.jsx";
import SignIn from "./pages/SignIn.jsx";
import Verification from "./pages/Verification.jsx";
import ChatScreen from "./pages/ChatPage.jsx";
import { Routes, Route } from 'react-router'; 

function App(){
    return (
        <>
        <Routes>
            <Route path="/" element={<SignIn />}></Route>
            <Route path="/signup" element={<SignUp />}></Route>
            <Route path="/verify" element={<Verification />}></Route>
            <Route path="/chat" element={<ChatScreen/>}></Route>
        </Routes>
        </>
    );
}

export default App;