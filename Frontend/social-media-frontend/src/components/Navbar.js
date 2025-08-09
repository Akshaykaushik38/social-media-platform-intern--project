import { Link, useLocation } from "react-router-dom";

export default function Navbar() {
  const location = useLocation();

  const navItems = [
    { label: "Feed", path: "/" },
    { label: "New Post", path: "/create-post" },
    { label: "Login", path: "/login" },
    { label: "Register", path: "/register" }
  ];

  return (
    <nav style={{
      display: "flex",
      justifyContent: "center",
      gap: "20px",
      padding: "15px 0",
      backgroundColor: "#000",
      width: "100vw",
      position: "relative",
      left: "50%",
      right: "50%",
      marginLeft: "-50vw",
      marginRight: "-50vw",
      marginTop: "0",
      marginBottom: "20px",
      boxShadow: "0 4px 15px rgba(0,0,0,0.3)",
      backdropFilter: "blur(10px)",
      borderBottom: "1px solid rgba(255,255,255,0.1)"
    }}>
      {navItems.map((item, i) => (
        <Link
          key={i}
          to={item.path}
          style={{
            color: location.pathname === item.path ? "#00d4ff" : "white",
            textDecoration: "none",
            fontWeight: "bold",
            fontSize: "15px",
            padding: "10px 18px",
            borderRadius: "8px",
            backgroundColor: location.pathname === item.path ? "rgba(0, 212, 255, 0.1)" : "transparent",
            border: location.pathname === item.path ? "1px solid rgba(0, 212, 255, 0.3)" : "1px solid transparent",
            transition: "all 0.3s ease",
            position: "relative",
            overflow: "hidden"
          }}
          onMouseEnter={(e) => {
            if (location.pathname !== item.path) {
              e.target.style.backgroundColor = "#333";
              e.target.style.transform = "translateY(-2px)";
              e.target.style.boxShadow = "0 4px 15px rgba(255,255,255,0.1)";
            }
          }}
          onMouseLeave={(e) => {
            if (location.pathname !== item.path) {
              e.target.style.backgroundColor = "transparent";
              e.target.style.transform = "translateY(0)";
              e.target.style.boxShadow = "none";
            }
          }}
        >
          {/* Add a subtle glow effect for active item */}
          {location.pathname === item.path && (
            <span style={{
              position: "absolute",
              top: "0",
              left: "0",
              right: "0",
              bottom: "0",
              background: "linear-gradient(45deg, rgba(0, 212, 255, 0.05), rgba(0, 150, 255, 0.05))",
              borderRadius: "8px",
              zIndex: "-1"
            }} />
          )}
          {item.label}
        </Link>
      ))}
    </nav>
  );
}