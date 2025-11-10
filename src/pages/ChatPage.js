import { useEffect, useState } from "react";
import io from "socket.io-client";
import {
  Box,
  Typography,
  TextField,
  Button,
  Container,
} from "@mui/material";
import API from "../api";
import Sidebar from "../components/Sidebar";
import ChatUserList from "../components/ChatUserList";

const ENDPOINT = "https://quickchat-backend-488c.onrender.com";
let socket;

function ChatPage() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [chatId, setChatId] = useState(null);
  const [user, setUser] = useState(null);
  const [socketConnected, setSocketConnected] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [typing, setTyping] = useState(false);

  // 1️⃣ Setup user + socket connection
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    API.get("/auth/me")
      .then(({ data }) => {
        setUser(data);
        socket = io(ENDPOINT);
        socket.emit("setup", data);

        socket.on("connected", () => {
          console.log("✅ Socket connected");
          setSocketConnected(true);
        });

        socket.on("message received", (newMsg) => {
          console.log("📩 Message received:", newMsg);
          if (newMsg.chat._id === chatId) {
            setMessages((prev) => [...prev, newMsg]);
          }
        });

        socket.on("typing", () => setIsTyping(true));
        socket.on("stop typing", () => setIsTyping(false));
      })
      .catch((err) => console.error("Error fetching user:", err));
  }, [chatId]);

  // 2️⃣ Load existing chats and first chat messages
  useEffect(() => {
    const fetchChats = async () => {
      try {
        const { data } = await API.get("/chats");
        if (data.length > 0 && !chatId) {
          const firstChat = data[0];
          setChatId(firstChat._id);
          console.log("💬 Joined chat:", firstChat._id);
          const msgs = await API.get(`/messages/${firstChat._id}`);
          setMessages(msgs.data);
          if (socketConnected) socket.emit("join chat", firstChat._id);
        }
      } catch (error) {
        console.error("Error fetching chats:", error);
      }
    };
    fetchChats();
  }, [socketConnected, chatId]);

  // 3️⃣ Load messages when a chat is selected
  useEffect(() => {
    const loadMessages = async () => {
      if (!chatId) return;
      try {
        const { data } = await API.get(`/messages/${chatId}`);
        setMessages(data);
        socket.emit("join chat", chatId);
        console.log("💬 Switched to chat:", chatId);
      } catch (error) {
        console.error("Error loading messages:", error);
      }
    };
    loadMessages();
  }, [chatId]);

  // 4️⃣ Start chat when a user is selected
  const handleStartChat = async (userId) => {
    try {
      const { data } = await API.post("/chats", { userId });
      setChatId(data._id);
      const msgs = await API.get(`/messages/${data._id}`);
      setMessages(msgs.data);
      socket.emit("join chat", data._id);
      console.log("🆕 New chat started with:", userId);
    } catch (err) {
      console.error("❌ Error creating chat:", err);
    }
  };

  // 5️⃣ Send message
  const sendMessage = async (e) => {
    e.preventDefault();
    if (!message.trim() || !chatId) return;

    try {
      socket.emit("stop typing", chatId);

      const { data } = await API.post("/messages", {
        content: message,
        chatId,
      });

      socket.emit("new message", data);
      setMessages([...messages, data]);
      setMessage("");
    } catch (err) {
      console.error("❌ Error sending message:", err);
      alert("Failed to send message. Check console.");
    }
  };

  // 6️⃣ Handle typing events
  const handleTyping = (e) => {
    setMessage(e.target.value);
    if (!socketConnected) return;

    if (!typing) {
      setTyping(true);
      socket.emit("typing", chatId);
    }

    const lastTypingTime = new Date().getTime();
    const timerLength = 3000;

    setTimeout(() => {
      const timeNow = new Date().getTime();
      const timeDiff = timeNow - lastTypingTime;
      if (timeDiff >= timerLength && typing) {
        socket.emit("stop typing", chatId);
        setTyping(false);
      }
    }, timerLength);
  };

  return (
    <Container sx={{ mt: 3 }}>
      <Typography variant="h4" align="center" gutterBottom>
        ⚡ QuickChat Pro
      </Typography>

      <Box
        sx={{
          display: "flex",
          border: "1px solid #ccc",
          borderRadius: "10px",
          height: "80vh",
          overflow: "hidden",
        }}
      >
        {/* 🧑‍🤝‍🧑 User List */}
        <ChatUserList onStartChat={handleStartChat} />

        {/* 💬 Chat Sidebar (existing chats) */}
        <Sidebar currentChatId={chatId} onSelectChat={setChatId} />

        {/* 💌 Chat Area */}
        <Box
          sx={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            p: 2,
          }}
        >
          <Box
            sx={{
              flex: 1,
              border: "1px solid #ccc",
              borderRadius: "10px",
              p: 2,
              overflowY: "auto",
              mb: 1,
              bgcolor: "#fafafa",
            }}
          >
            {messages.length === 0 ? (
              <Typography align="center" color="text.secondary">
                No messages yet. Start chatting!
              </Typography>
            ) : (
              messages.map((msg, idx) => (
                <Box
                  key={idx}
                  sx={{
                    display: "flex",
                    justifyContent:
                      msg.sender._id === user?._id
                        ? "flex-end"
                        : "flex-start",
                    mb: 1,
                  }}
                >
                  <Typography
                    sx={{
                      backgroundColor:
                        msg.sender._id === user?._id
                          ? "#1976d2"
                          : "#e4e6eb",
                      color:
                        msg.sender._id === user?._id
                          ? "white"
                          : "black",
                      px: 2,
                      py: 1,
                      borderRadius: "20px",
                      maxWidth: "60%",
                      wordBreak: "break-word",
                    }}
                  >
                    {msg.content}
                  </Typography>
                </Box>
              ))
            )}
          </Box>

          {/* ✍️ Typing Indicator */}
          {isTyping && (
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ ml: 2, mb: 1 }}
            >
              ✍️ The other user is typing...
            </Typography>
          )}

          {/* 💬 Message Input */}
          <form
            onSubmit={sendMessage}
            style={{ display: "flex", gap: "10px" }}
          >
            <TextField
              fullWidth
              variant="outlined"
              placeholder="Type a message..."
              value={message}
              onChange={handleTyping}
            />
            <Button
              type="submit"
              variant="contained"
              disabled={!socketConnected}
            >
              Send
            </Button>
          </form>
        </Box>
      </Box>
    </Container>
  );
}

export default ChatPage;
