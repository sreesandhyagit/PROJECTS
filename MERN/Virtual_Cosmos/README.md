# 🌌 Virtual Cosmos – Real-Time Proximity Chat App

## 🚀 Overview
Virtual Cosmos is a 2D real-time multiplayer environment where users can move around and interact based on proximity.

- 👥 Users appear as avatars (circles)
- 🎮 Move using keyboard (W, A, S, D)
- 📡 Real-time updates using WebSockets
- 💬 Chat activates when users are nearby
- ❌ Chat disconnects when users move away

---

## 🎯 Features

### ✅ User Movement
- Move using W, A, S, D keys
- Real-time position updates

### ✅ Real-Time Multiplayer
- Multiple users visible
- Synced using Socket.IO

### ✅ Proximity Detection
- Radius-based detection (100px)
- Auto connect/disconnect

### ✅ Chat System
- Chat appears when users are nearby
- Disappears when users move away

### ✅ UI/UX
- PixiJS canvas rendering
- Chat panel on right side
- Clean layout (no scrolling)

---

## 🛠 Tech Stack

### Frontend
- React (Vite)
- PixiJS
- Socket.IO Client

### Backend
- Node.js
- Express.js
- Socket.IO

---

## 📁 Project Structure
/cosmos_frontend
├── App.jsx
├── socket.js
└── main.jsx

/cosmos_backend
└── server.js


---

## ⚙️ Setup Instructions

### 1️⃣ Clone the repo
```bash
git clone https://github.com/your-username/virtual-cosmos.git
cd virtual-cosmos
2️⃣ Run Backend
cd cosmos_backend
npm install
node server.js

Server runs on: http://localhost:3000

3️⃣ Run Frontend
cd cosmos_frontend
npm install
npm run dev

App runs on: http://localhost:5173

🎮 How to Use
Enter your username
Move using W, A, S, D
Move near another user
Chat will appear automatically
Move away → chat disappears
🔌 Socket Events
Client → Server
move
sendMessage
Server → Client
initUsers
updateUsers
nearbyUsers
receiveMessage


🎥 Demo Video

https://drive.google.com/file/d/1tmikeH__pNXa4C60FfRNjMpk76Ypzdfb/view?usp=sharing

👩‍💻 Author

Sreesandhya Ajesh