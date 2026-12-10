const http = require("http");
const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const cookieParser = require("cookie-parser");

// Local module
const connectDB = require("./config/db.js");
const authRouter = require("./routes/authRoute.js");
const chatRouter = require("./routes/chatRoute.js");

const app = express();
const server = http.createServer(app);
dotenv.config();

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

app.use("/api/auth", authRouter);
app.use("/api/chat", chatRouter);

const PORT = process.env.PORT;

server.listen(PORT, async () => {
  await connectDB();
  console.log(`Server is running on http://localhost:${PORT}`);
});
