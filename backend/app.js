const http = require("http");
const express = require("express");
// const bodyParser = require("body-parser");
const dotenv = require("dotenv");

// Local module
const connectDB = require("./config/db.js");

const app = express();
const server = http.createServer(app);

dotenv.config();

app.get('/', (req, res)=> {
    console.log("All good.");
    res.end();
});

const PORT = process.env.PORT;


server.listen(PORT, async ()=> {
    await connectDB();
    console.log(`Server is running on http://localhost:${PORT}`);
})