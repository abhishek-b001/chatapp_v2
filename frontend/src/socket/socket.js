import { io } from "socket.io-client";

const API_URL = import.meta.env.VITE_SERVER;
const SOCKET_URL = API_URL
  ? new URL(API_URL, window.location.origin).origin
  : window.location.origin;

// autoConnect: false because we only want to connect after confirming that the user is logged in.
export const socket = io(SOCKET_URL, {
  autoConnect: false,
  withCredentials: true,
});
