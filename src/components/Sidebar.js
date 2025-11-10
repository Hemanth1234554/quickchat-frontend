import { useEffect, useState } from "react";
import { Box, Typography, List, ListItem, Avatar } from "@mui/material";
import API from "../api";

function Sidebar({ currentChatId, onSelectChat }) {
  const [chats, setChats] = useState([]);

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

  return (
    <Box
      sx={{
        width: "25%",
        height: "80vh",
        borderRight: "1px solid #ccc",
        overflowY: "auto",
        p: 2,
      }}
    >
      <Typography variant="h6" gutterBottom>
        💬 Chats
      </Typography>
      <List>
        {chats.length === 0 ? (
          <Typography color="text.secondary" align="center">
            No chats found.
          </Typography>
        ) : (
          chats.map((chat) => (
            <ListItem
              button
              key={chat._id}
              onClick={() => onSelectChat(chat._id)}
              sx={{
                backgroundColor: chat._id === currentChatId ? "#e3f2fd" : "white",
                borderRadius: "10px",
                mb: 1,
                "&:hover": { backgroundColor: "#f5f5f5" },
              }}
            >
              <Avatar sx={{ mr: 2 }}>
                {chat.isGroupChat ? "G" : "U"}
              </Avatar>
              <Typography>
                {chat.isGroupChat
                  ? chat.chatName
                  : chat.users.find((u) => u.name !== "Hemanth Kumar")?.name}
              </Typography>
            </ListItem>
          ))
        )}
      </List>
    </Box>
  );
}

export default Sidebar;
