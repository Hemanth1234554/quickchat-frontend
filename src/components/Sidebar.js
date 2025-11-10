import { useEffect, useState } from "react";
import { Box, Typography, List, ListItem, Avatar } from "@mui/material";
import API from "../api";

function Sidebar({ currentChatId, onSelectChat }) {
  const [chats, setChats] = useState([]);
  const [loggedUser, setLoggedUser] = useState(null);

  // Load user from localStorage
  useEffect(() => {
    const userInfo = JSON.parse(localStorage.getItem("user"));
    setLoggedUser(userInfo);
  }, []);

  // Fetch all chats
  useEffect(() => {
    const fetchChats = async () => {
      try {
        const { data } = await API.get("/chats");
        setChats(data);
      } catch (err) {
        console.error("❌ Error fetching chats:", err);
      }
    };
    fetchChats();
  }, []);

  // Get chat display name (the other person)
  const getChatName = (chat) => {
    if (chat.isGroupChat) return chat.chatName;
    const otherUser = chat.users.find((u) => u._id !== loggedUser?._id);
    return otherUser?.name || "Unknown User";
  };

  return (
    <Box
      sx={{
        width: "25%",
        height: "80vh",
        borderRight: "1px solid #ccc",
        overflowY: "auto",
        p: 2,
        bgcolor: "#fff",
      }}
    >
      <Typography
        variant="h6"
        sx={{
          mb: 2,
          fontWeight: "600",
          color: "#7b1fa2",
          display: "flex",
          alignItems: "center",
          gap: 1,
        }}
      >
        💭 Chats
      </Typography>

      <List>
        {chats.length === 0 ? (
          <Typography color="text.secondary" align="center">
            No chats found.
          </Typography>
        ) : (
          chats.map((chat) => {
            const chatName = getChatName(chat);
            return (
              <ListItem
                key={chat._id}
                onClick={() => onSelectChat(chat)}
                sx={{
                  backgroundColor:
                    chat._id === currentChatId ? "#e3f2fd" : "white",
                  borderRadius: "10px",
                  mb: 1,
                  cursor: "pointer",
                  "&:hover": { backgroundColor: "#f5f5f5" },
                  display: "flex",
                  alignItems: "center",
                }}
              >
                <Avatar sx={{ mr: 2 }}>
                  {chatName?.[0]?.toUpperCase() || "?"}
                </Avatar>
                <Typography>{chatName}</Typography>
              </ListItem>
            );
          })
        )}
      </List>
    </Box>
  );
}

export default Sidebar;
