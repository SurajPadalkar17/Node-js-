const express = require("express");
const http = require("http");
const path = require("path");
const app = express();
const server = http.createServer(app);
const {Server} = require("socket.io");

const io = new Server(server);

//socket connection

io.on('connection', (socket) => {
    socket.on("user-message" , (message) => {
        io.emit("user-message" , message);
    });
});



app.use(express.static(path.resolve("./public")));


app.get("/" , (req , res) => {
    res.sendFile("./public/index.html");
})

server.listen(8000, () => {
    console.log("Server is running on http://localhost:8000");
});