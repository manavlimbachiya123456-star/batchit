import { createContext, useContext, useEffect, useState, useRef } from "react";
import { SocketContext } from "./SocketContext";
import { AuthContext } from "./AuthContext";

export const NotificationContext = createContext();

export const NotificationProvider = ({ children }) => {
  const { socket } = useContext(SocketContext);
  const { user } = useContext(AuthContext);
  const [toasts, setToasts] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null); // which chat is currently open
  const audioRef = useRef(null);

  useEffect(() => {
    audioRef.current = new Audio(
      "https://cdn.jsdelivr.net/gh/naptha/sounds/notification.mp3"
    );
  }, []);

  useEffect(() => {
    if (!socket) return;

    const handleIncoming = (msg) => {
      // don't notify if you're already looking at that chat
      if (msg.senderId === activeChatId) return;

      const toastId = Date.now();
      setToasts((prev) => [
        ...prev,
        {
          id: toastId,
          senderId: msg.senderId,
          senderName: msg.senderName || "New message",
          text: msg.text,
        },
      ]);

      audioRef.current?.play().catch(() => {});

      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== toastId));
      }, 5000);
    };

    socket.on("receiveMessage", handleIncoming);
    return () => socket.off("receiveMessage", handleIncoming);
  }, [socket, activeChatId]);

  const dismissToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <NotificationContext.Provider value={{ toasts, dismissToast, setActiveChatId }}>
      {children}
    </NotificationContext.Provider>
  );
};