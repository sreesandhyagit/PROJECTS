import { useEffect, useRef, useState } from "react";
import { socket } from "./socket";
import * as PIXI from "pixi.js";

function App() {
    const pixiRef = useRef(null);
    const appRef = useRef(null);

    const [users, setUsers] = useState({});
    const [username, setUsername] = useState("");
    const [position, setPosition] = useState({ x: 200, y: 200 });
    const [nearby, setNearby] = useState([]);
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState("");
    const [isNameSet, setIsNameSet] = useState(false);

    // INIT PIXI 
    useEffect(() => {
        const initPixi = async () => {
            if (appRef.current) return; //  prevent double init

            const app = new PIXI.Application();

            await app.init({
                width: pixiRef.current.clientWidth,
                height: pixiRef.current.clientHeight,
                backgroundColor: 0x0f172a,
            });

            // clear old canvas
            pixiRef.current.innerHTML = "";

            pixiRef.current.appendChild(app.canvas);
            appRef.current = app;

            const resize = () => {
                app.renderer.resize(
                    pixiRef.current.clientWidth,
                    pixiRef.current.clientHeight
                );
            };

            window.addEventListener("resize", resize);

            return () => window.removeEventListener("resize", resize);
        };

        initPixi();

        return () => {
            if (appRef.current) {
                appRef.current.destroy(true, true);
                appRef.current = null; // reset
            }
        };
    }, []);

    //  SOCKET
    useEffect(() => {
        socket.on("connect", () => {
            console.log("Connected:", socket.id);
            socket.emit("move", { ...position, username });
        });

        socket.on("initUsers", (data) => setUsers(data));
        socket.on("updateUsers", (data) => setUsers(data));
        socket.on("nearbyUsers", setNearby);

        socket.on("receiveMessage", (msg) => {
            setMessages((prev) => [...prev, msg]);
        });

        return () => {
            socket.off("initUsers");
            socket.off("updateUsers");
            socket.off("nearbyUsers");
            socket.off("receiveMessage");
        };
    }, [username]);

    //  MOVEMENT
    useEffect(() => {
        const handleKey = (e) => {
            if (!isNameSet) return;

            setPosition((prev) => {
                let newPos = { ...prev };

                if (e.key === "w") newPos.y -= 10;
                if (e.key === "s") newPos.y += 10;
                if (e.key === "a") newPos.x -= 10;
                if (e.key === "d") newPos.x += 10;

                socket.emit("move", { ...newPos, username });

                return newPos;
            });
        };

        window.addEventListener("keydown", handleKey);
        return () => window.removeEventListener("keydown", handleKey);
    }, [username, isNameSet]);

    //  DRAW USERS
    useEffect(() => {
        const app = appRef.current;
        if (!app) return;

        app.stage.removeChildren();

        const RADIUS = 100;
        const myUser = users[socket.id];

        Object.keys(users).forEach((id) => {
            const user = users[id];
            const circle = new PIXI.Graphics();
            let color = 0x3b82f6;

            if (id === socket.id) {
                color = 0x22c55e;
            } else if (myUser) {
                const dx = user.x - myUser.x;
                const dy = user.y - myUser.y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < RADIUS) {
                    color = 0xef4444;
                }
            }

            circle.circle(0, 0, 15).fill(color);
            circle.x = user.x;
            circle.y = user.y;

            app.stage.addChild(circle);

            const text = new PIXI.Text({
                text: user.username || "User",
                style: { fill: 0xffffff, fontSize: 12 },
            });

            text.anchor.set(0.5);
            text.x = user.x;
            text.y = user.y - 25;

            app.stage.addChild(text);
        });

        //  Radius circle
        if (myUser) {
            const radiusCircle = new PIXI.Graphics();

            radiusCircle
                .circle(0, 0, RADIUS)
                .stroke({ width: 2, color: 0xffffff });

            radiusCircle.x = myUser.x;
            radiusCircle.y = myUser.y;

            app.stage.addChild(radiusCircle);
        }
    }, [users]);

    //  SEND MESSAGE
    const sendMessage = () => {
        if (nearby.length > 0 && input.trim()) {
            socket.emit("sendMessage", {
                message: input,
                to: nearby[0],
            });
            setInput("");
        }
    };

    const isConnected = nearby.length > 0;

    return (
        <div
            style={{
                height: "100vh",
                display: "flex",
                flexDirection: "column",
                background: "#0f172a",
                color: "white",
                padding: "10px",
                overflow: "hidden",
            }}
        >
            {/* HEADER */}
            <div style={{ flexShrink: 0 }}>
                <h2>🌌 Virtual World</h2>
                <p>Users: {Object.keys(users).length}</p>
                <p>Nearby: {nearby.length}</p>
                <p>Status: {isConnected ? "Connected" : "Not Connected"}</p>
                <p>🔗 Connected Users: {nearby.length}</p>
                {!isNameSet && (
                    <div>
                        <input
                            placeholder="Enter name"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                        />
                        <button onClick={() => setIsNameSet(true)}>
                            Set Name
                        </button>
                    </div>
                )}

                {isNameSet && <p>👤 You: {username}</p>}
            </div>

            {/* MAIN */}
            <div
                style={{
                    flex: 1,
                    display: "flex",
                    gap: "10px",
                    minHeight: 0,
                    height: "100%",
                }}
            >
                {/* CANVAS */}
                <div
                    ref={pixiRef}
                    style={{
                        flex: 1,
                        height: "100%",
                        overflow: "hidden",
                        border: "2px solid #1e293b",
                        borderRadius: "10px",
                    }}
                />

                {/* CHAT */}
                
                {nearby.length > 0 && (
                    <div
                        style={{    
                            width: "300px",
                            display: "flex",
                            flexDirection: "column",
                            background: "white",
                            color: "black",
                            borderRadius: "10px",
                            padding: "10px",
                            minHeight: 0,
                        }}
                    >
                        <h3>💬 Chat</h3>

                        <div
                            style={{
                                flex: 1,
                                overflowY: "auto",
                                border: "1px solid #ccc",
                                marginBottom: "10px",
                                padding: "5px",
                                minHeight: 0,
                            }}
                        >
                            {messages.map((m, i) => (
                                <p key={i}>
                                    <b>
                                        {m.from === socket.id
                                            ? "Me"
                                            : users[m.from]?.username ||
                                              "User"}
                                        :
                                    </b>{" "}
                                    {m.message}
                                </p>
                            ))}
                        </div>

                        <div>
                            <input
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder="Message..."
                                style={{ width: "70%" }}
                            />
                            <button onClick={sendMessage}>Send</button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default App;