// server.js
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");

const app = express();
app.use(cors());

const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: "*",
    },
});

let users = {};

io.on("connection", (socket) => {
    console.log("User connected:", socket.id);

    //  Add user initially
    users[socket.id] = {
        x: 200,
        y: 200,
        username: "User"
    };

    //  Send all users to new client
    socket.emit("initUsers", users);

    //  Update movement
    socket.on("move", (data) => {
        // users[socket.id] = {
        //     x: data.x,
        //     y: data.y,
        //     username: data.username || "User"
        // };
        users[socket.id] = data;
        //  send to everyone
        io.emit("updateUsers", users);

        //  nearby detection
        const nearby = [];

        for (let id in users) {
            if (id !== socket.id) {
                const dx = users[id].x - data.x;
                const dy = users[id].y - data.y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < 100) {
                    nearby.push(id);
                    // JOIN ROOM
                    const room = [socket.id, id].sort().join("-");
                    socket.join(room);
                }
            }
        }
        socket.emit("nearbyUsers", nearby);
    });

    // chat
    socket.on("sendMessage", ({ message, to }) => {
        const room = [socket.id, to].sort().join("-"); 
        io.to(to).emit("receiveMessage", {
            message,
            from: socket.id
        });

        socket.emit("receiveMessage", {
            message,
            from: socket.id
        });
    });

    // disconnect
    socket.on("disconnect", () => {
        console.log("User disconnected:", socket.id);
        delete users[socket.id];
        io.emit("updateUsers", users);
    });
});

server.listen(3000, () => {
    console.log("Server running on port 3000");
});