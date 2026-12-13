const http = require("http");
const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
const cookie = require("cookie");

// Local module
const connectDB = require("./config/db.js");
const authRouter = require("./routes/authRoute.js");
const chatRouter = require("./routes/chatRoute.js");
const { getAcceptedContactIds } = require("./utils/socketHelper.js");

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    credentials: true,
  },
});

// Store online users and their socket connections
const onlineUsers = new Map();
app.set("onlineUsers", onlineUsers);

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);

app.use(cookieParser());

//body-parser is included in express
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Socket accessible to all controllers.
app.set("io", io);

// Socket authentication
// We identify the logged-in user
// And also store the userId into socket.
io.use((socket, next) => {
  try {
    // 1. Read cookies from the incoming socket request
    const cookies = cookie.parseCookie(socket.handshake.headers.cookie || "");

    // 2. Extract JWT
    const token = cookies.token;

    if (!token) {
      console.log("Socket: Token not received");
      return next(new Error("Token missing"));
    }

    // 3. Verify JWT
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 4. Attach authenticated user ID
    socket.userId = decoded.userId;

    console.log("Socket authentication successful:", socket.userId);

    next();
  } catch (err) {
    console.log("Socket authentication error:", err.message);

    next(new Error("Invalid socket authentication"));
  }
});

// Socket connection
io.on("connection", async (socket) => {
  const userId = socket.userId.toString();

  socket.join(`user:${userId}`);

  let sockets = onlineUsers.get(userId);
  const firstConnection = !sockets;

  if (!sockets) {
    sockets = new Set();
    onlineUsers.set(userId, sockets);
  }

  sockets.add(socket.id);

  try {
    const contactIds = await getAcceptedContactIds(userId);

    // Send current online contacts to this user
    socket.emit(
      "presence:initial",
      contactIds.filter((id) => onlineUsers.has(id)),
    );

    // Notify contacts that this user came online
    if (firstConnection) {
      contactIds.forEach((id) => {
        io.to(`user:${id}`).emit("presence:update", {
          userId,
          isOnline: true,
        });
      });
    }
  } catch (err) {
    console.log("Presence error:", err.message);
  }

  socket.on("disconnect", async () => {
    const sockets = onlineUsers.get(userId);

    if (!sockets) return;

    sockets.delete(socket.id);

    // Another tab/device is still connected
    if (sockets.size > 0) return;

    onlineUsers.delete(userId);

    try {
      const contactIds = await getAcceptedContactIds(userId);

      // Don't announce offline if the user reconnected meanwhile
      if (onlineUsers.has(userId)) return;

      contactIds.forEach((id) => {
        io.to(`user:${id}`).emit("presence:update", {
          userId,
          isOnline: false,
        });
      });
    } catch (err) {
      console.log("Presence disconnect error:", err.message);
    }
  });
});

app.use("/api/auth", authRouter);
app.use("/api/chat", chatRouter);

const PORT = process.env.PORT;

server.listen(PORT, async () => {
  await connectDB();
  console.log(`Server is running on http://localhost:${PORT}`);
});
