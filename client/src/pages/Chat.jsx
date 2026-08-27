import { useContext, useEffect, useState, useRef } from "react";
import { AuthContext } from "../context/AuthContext";
import { SocketContext } from "../context/SocketContext";
import { NotificationContext } from "../context/NotificationContext";
import ToastContainer from "../components/ToastContainer";
import axiosInstance from "../utils/axiosInstance";

const Chat = () => {
  const { user, logout } = useContext(AuthContext);
  const { socket, onlineUsers } = useContext(SocketContext);
  const { setActiveChatId } = useContext(NotificationContext);

  const [search, setSearch] = useState("");
  const [results, setResults] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const bottomRef = useRef();

  // tell NotificationContext which chat is open (so it doesn't toast for that sender)
  useEffect(() => {
    setActiveChatId(selectedUser?._id || null);
    return () => setActiveChatId(null);
  }, [selectedUser]);

  // load recent conversations on mount
  useEffect(() => {
    axiosInstance.get("/messages/conversations").then(({ data }) => setConversations(data));
  }, []);

  // when a toast is clicked, open that user's chat
  const openChatFromToast = async (senderId) => {
    if (selectedUser?._id === senderId) return;
    const { data } = await axiosInstance.get(`/users/${senderId}`);
    setSelectedUser(data);
  };

  // debounced search
  useEffect(() => {
    const delay = setTimeout(async () => {
      if (!search.trim()) return setResults([]);
      const { data } = await axiosInstance.get(`/users/search?name=${search}`);
      setResults(data);
    }, 300);
    return () => clearTimeout(delay);
  }, [search]);

  // load chat history when a user is selected
  useEffect(() => {
    if (!selectedUser) return;
    axiosInstance.get(`/messages/${selectedUser._id}`).then(({ data }) => setMessages(data));
  }, [selectedUser]);

  // add/move selected user to top of conversations list
  useEffect(() => {
    if (!selectedUser) return;
    setConversations((prev) => {
      const exists = prev.find((c) => c._id === selectedUser._id);
      const updated = exists ? prev.filter((c) => c._id !== selectedUser._id) : prev;
      return [
        { ...selectedUser, lastMessage: exists?.lastMessage || "", lastMessageAt: new Date() },
        ...updated,
      ];
    });
  }, [selectedUser]);

  // update conversation preview whenever messages change
  useEffect(() => {
    if (messages.length === 0 || !selectedUser) return;
    const last = messages[messages.length - 1];
    setConversations((prev) =>
      prev.map((c) =>
        c._id === selectedUser._id
          ? { ...c, lastMessage: last.text, lastMessageAt: last.createdAt }
          : c
      )
    );
  }, [messages]);

  // listen for incoming messages (updates open chat)
  useEffect(() => {
    if (!socket) return;
    socket.on("receiveMessage", (msg) => {
      if (selectedUser && msg.senderId === selectedUser._id) {
        setMessages((prev) => [...prev, msg]);
      }
    });
    return () => socket.off("receiveMessage");
  }, [socket, selectedUser]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async () => {
    if (!text.trim() || !selectedUser) return;
    const { data } = await axiosInstance.post("/messages/send", {
      receiverId: selectedUser._id,
      text,
    });
    setMessages((prev) => [...prev, data]);
    socket.emit("sendMessage", { ...data, receiverId: selectedUser._id });
    setText("");
  };

  const sidebarList = search.trim() ? results : conversations;

  return (
    <div className="flex h-screen bg-[#0b141a] text-gray-200 overflow-hidden relative">
      <ToastContainer onToastClick={openChatFromToast} />

      {/* Sidebar */}
      <div
        className={`
          w-full md:w-[380px] border-r border-[#222d34] flex flex-col
          ${selectedUser ? "hidden md:flex" : "flex"}
        `}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 bg-[#202c33]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 shrink-0 rounded-full bg-emerald-600 flex items-center justify-center font-bold text-white">
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="font-semibold truncate">{user?.name}</p>
              <p className="text-xs text-emerald-400">🦇 BatChit</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="text-xs bg-red-600/80 hover:bg-red-600 px-3 py-1.5 rounded-full transition shrink-0"
          >
            Logout
          </button>
        </div>

        {/* Search */}
        <div className="p-3">
          <input
            type="text"
            placeholder="Search people by name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#202c33] text-sm px-4 py-2.5 rounded-lg outline-none placeholder-gray-400 focus:ring-2 focus:ring-emerald-600"
          />
        </div>

        {/* Conversations / Search Results */}
        <div className="flex-1 overflow-y-auto">
          {sidebarList.map((u) => (
            <div
              key={u._id}
              onClick={() => setSelectedUser(u)}
              className={`flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-[#202c33] transition ${
                selectedUser?._id === u._id ? "bg-[#2a3942]" : ""
              }`}
            >
              <div className="relative shrink-0">
                <div className="w-11 h-11 rounded-full bg-gray-600 flex items-center justify-center font-bold text-white">
                  {u.name[0].toUpperCase()}
                </div>
                {onlineUsers.includes(u._id) && (
                  <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 rounded-full border-2 border-[#111b21]" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium truncate">{u.name}</p>
                <p className="text-xs text-gray-400 truncate">
                  {u.lastMessage || u.status}
                </p>
              </div>
            </div>
          ))}

          {search.trim() && results.length === 0 && (
            <p className="text-center text-sm text-gray-500 mt-6">No users found</p>
          )}
          {!search.trim() && conversations.length === 0 && (
            <p className="text-center text-sm text-gray-500 mt-6">
              Search a name to start chatting
            </p>
          )}
        </div>
      </div>

      {/* Chat Window */}
      <div
        className={`
          flex-1 flex-col
          ${selectedUser ? "flex" : "hidden md:flex"}
        `}
      >
        {selectedUser ? (
          <>
            {/* Chat header */}
            <div className="flex items-center gap-3 px-3 md:px-5 py-3 bg-[#202c33] border-b border-[#222d34]">
              <button
                onClick={() => setSelectedUser(null)}
                className="md:hidden text-xl px-1 text-gray-300"
              >
                ←
              </button>
              <div className="w-10 h-10 shrink-0 rounded-full bg-gray-600 flex items-center justify-center font-bold text-white">
                {selectedUser.name[0].toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="font-medium truncate">{selectedUser.name}</p>
                <p className="text-xs text-gray-400">
                  {onlineUsers.includes(selectedUser._id) ? "Online" : "Offline"}
                </p>
              </div>
            </div>

            {/* Messages */}
            <div
              className="flex-1 overflow-y-auto p-3 md:p-6 space-y-2"
              style={{
                backgroundImage: "radial-gradient(#222d34 1px, transparent 1px)",
                backgroundSize: "20px 20px",
              }}
            >
              {messages.map((m) => (
                <div
                  key={m._id}
                  className={`flex ${m.senderId === user._id ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] sm:max-w-xs px-4 py-2 rounded-2xl text-sm break-words ${
                      m.senderId === user._id
                        ? "bg-emerald-600 text-white rounded-br-sm"
                        : "bg-[#202c33] text-gray-100 rounded-bl-sm"
                    }`}
                  >
                    {m.text}
                  </div>
                </div>
              ))}
              <div ref={bottomRef} />
            </div>

            {/* Input */}
            <div className="flex items-center gap-2 md:gap-3 px-3 md:px-5 py-3 md:py-4 bg-[#202c33]">
              <input
                type="text"
                placeholder="Type a message"
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                className="flex-1 bg-[#2a3942] px-4 py-2.5 rounded-full text-sm outline-none placeholder-gray-400 min-w-0"
              />
              <button
                onClick={sendMessage}
                className="bg-emerald-600 hover:bg-emerald-700 w-10 h-10 shrink-0 rounded-full flex items-center justify-center transition"
              >
                ➤
              </button>
            </div>
          </>
        ) : (
          <div className="flex-1 flex-col items-center justify-center text-gray-500 hidden md:flex">
            <p className="text-5xl mb-3">🦇</p>
            <p className="text-xl font-semibold text-gray-300">BatChit</p>
            <p className="text-sm mt-1">Search a name to start chatting</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Chat;