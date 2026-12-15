import { io } from "socket.io-client";

const URL = "https://chatapp-v2-u6h4.onrender.com";

// autoConnect: false because we only want to connect after confirming that the user is logged in.
export const socket = io(URL, {
  autoConnect: false,
  withCredentials: true,
});
