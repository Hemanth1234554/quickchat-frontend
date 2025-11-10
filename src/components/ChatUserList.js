import { useEffect, useState } from "react";
import { Box, Typography, List, ListItem, Avatar } from "@mui/material";
import API from "../api";

function ChatUserList({ onStartChat }) {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const { data } = await API.get("/auth/users"); // backend route you’ll create next
        setUsers(data);
      } catch (err) {
        console.error("❌ Error fetching users:", err);
      }
    };
    fetchUsers();
  }, []);

  return (
    <Box
      sx={{
        width: "25%",
        borderRight: "1px solid #ccc",
        overflowY: "auto",
        p: 2,
      }}
    >
      <Typography variant="h6" gutterBottom>
        👥 Users
      </Typography>
      <List>
        {users.map((u) => (
          <ListItem
            button
            key={u._id}
            onClick={() => onStartChat(u._id, u.name)}
            sx={{
              "&:hover": { backgroundColor: "#f5f5f5" },
              borderRadius: "10px",
              mb: 1,
              cursor: "pointer", // 👈 add pointer
            }}
          >
            <Avatar sx={{ mr: 2 }}>{u.name[0]}</Avatar>
            <Typography>{u.name}</Typography>
          </ListItem>
        ))}
      </List>
    </Box>
  );
}

export default ChatUserList;
