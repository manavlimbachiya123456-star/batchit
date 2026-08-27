const { Server } = require("socket.io");
const User = require("./models/User");

let io;
const onlineUsers = new Map();

const initSocket = (server) => {
 io = new Server(server, {
  cors: {
    origin: ["http://localhost:5173", "https://batchit-client.onrender.com"],
    credentials: true,
  },
});

  io.on("connection", (socket) => {
    const userId = socket.handshake.query.userId;
    if (userId) onlineUsers.set(userId, socket.id);

    io.emit("onlineUsers", Array.from(onlineUsers.keys()));

    socket.on("sendMessage", async (message) => {
      const receiverSocketId = onlineUsers.get(message.receiverId);
      if (receiverSocketId) {
        const sender = await User.findById(message.senderId).select("name");
        io.to(receiverSocketId).emit("receiveMessage", {
          ...message,
          senderName: sender?.name || "Someone",
        });
      }
    });

    socket.on("disconnect", () => {
      onlineUsers.delete(userId);
      io.emit("onlineUsers", Array.from(onlineUsers.keys()));
    });
  });
};

module.exports = { initSocket };