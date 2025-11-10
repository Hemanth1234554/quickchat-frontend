import { Box, Typography, Button } from "@mui/material";
import { useNavigate } from "react-router-dom";

function Home() {
  const navigate = useNavigate();
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        height: "80vh",
        textAlign: "center",
      }}
    >
      <Typography variant="h3" gutterBottom>
        ⚡ Welcome to QuickChat Pro
      </Typography>
      <Typography variant="h6" color="text.secondary" sx={{ mb: 4 }}>
        Chat instantly with your friends in realtime 🔥
      </Typography>

      <Box>
        <Button
          variant="contained"
          color="primary"
          sx={{ mr: 2 }}
          onClick={() => navigate("/register")}
        >
          Get Started
        </Button>
        <Button variant="outlined" color="primary" onClick={() => navigate("/login")}>
          Already have an account? Login
        </Button>
      </Box>
    </Box>
  );
}

export default Home;
