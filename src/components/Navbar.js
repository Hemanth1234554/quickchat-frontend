import { AppBar, Toolbar, Typography, Button, Box } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

function Navbar() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    navigate("/login");
  };

  const token = localStorage.getItem("token");

  return (
    <AppBar position="static" color="primary">
      <Toolbar sx={{ justifyContent: "space-between" }}>
        <Typography
          variant="h6"
          sx={{ cursor: "pointer", fontWeight: "bold" }}
          onClick={() => navigate("/")}
        >
          ⚡ QuickChat Pro
        </Typography>

        {/* 👋 Show welcome text if logged in */}
        {user && (
          <Typography
            variant="body1"
            sx={{
              fontWeight: "500",
              fontSize: "1.1rem",
              letterSpacing: "0.5px",
            }}
          >
            👋 Welcome, {user.name}
          </Typography>
        )}

        <Box>
          {!token ? (
            <>
              <Button
                color="inherit"
                sx={{ cursor: "pointer" }}
                onClick={() => navigate("/login")}
              >
                Login
              </Button>
              <Button
                color="inherit"
                sx={{ cursor: "pointer" }}
                onClick={() => navigate("/register")}
              >
                Register
              </Button>
            </>
          ) : (
            <>
              <Button
                color="inherit"
                sx={{ cursor: "pointer" }}
                onClick={() => navigate("/chat")}
              >
                Chat
              </Button>
              <Button
                color="inherit"
                sx={{ cursor: "pointer" }}
                onClick={handleLogout}
              >
                Logout
              </Button>
            </>
          )}
        </Box>
      </Toolbar>
    </AppBar>
  );
}

export default Navbar;
