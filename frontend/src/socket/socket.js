import { io } from "socket.io-client";

const URL = "http://localhost:3000";

// autoConnect: false because we only want to connect after confirming that the user is logged in.
export const socket = io(URL, {
  autoConnect: false,
  withCredentials: true,
});
