import { useEffect, useState } from "react";

const API_BASE = process.env.REACT_APP_API_BASE || "http://localhost:5050";

export default function Suggestions() {
  const [allUsers, setAllUsers] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [following, setFollowing] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchUsers = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      setError("No authentication token found. Please log in.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // ✅ Fetch current user
      const res1 = await fetch(`${API_BASE}/api/users/profile`, {
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      });

      if (!res1.ok) throw new Error(`Profile fetch failed: ${res1.status}`);

      const user = await res1.json();
      setCurrentUser(user);
      setFollowing(user.following?.map((id) => id.toString()) || []);

      // ✅ Fetch all users
      const res2 = await fetch(`${API_BASE}/api/users/all`, {
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      });

      if (!res2.ok) throw new Error(`Users fetch failed: ${res2.status}`);

      const users = await res2.json();
      const filteredUsers = users.filter((u) => u._id !== user._id);
      setAllUsers(filteredUsers);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleFollow = async (targetId, isFollowing) => {
    const token = localStorage.getItem("token");
    if (!token) {
      alert("❌ Please log in to follow users");
      return;
    }

    const endpoint = isFollowing ? "unfollow" : "follow";
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE}/api/users/${targetId}/${endpoint}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      });

      const data = await response.json();

      if (response.ok) {
        await fetchUsers(); // Refresh data
      } else {
        alert("❌ " + (data.msg || data.error || "Failed to follow/unfollow"));
      }
    } catch (err) {
      alert("❌ Failed to follow/unfollow: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  // ✅ Render
  if (loading) return <p style={{ textAlign: "center" }}>Loading suggestions...</p>;
  if (error) return <p style={{ textAlign: "center", color: "red" }}>{error}</p>;

  return (
    <div style={{ padding: "30px", maxWidth: "600px", margin: "0 auto" }}>
      <h2 style={{ marginBottom: "20px", textAlign: "center" }}>👥 People You May Know</h2>

      {allUsers.length === 0 ? (
        <p style={{ textAlign: "center", color: "#666" }}>No users to suggest</p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
          {allUsers.map((user) => {
            const isFollowing = following.includes(user._id);
            return (
              <div
                key={user._id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "15px",
                  borderRadius: "10px",
                  background: "#fff",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                }}
              >
                <div>
                  <p style={{ margin: 0, fontWeight: "bold" }}>{user.username}</p>
                  <p style={{ margin: 0, fontSize: "14px", color: "#666" }}>{user.email}</p>
                </div>
                <button
                  onClick={() => handleFollow(user._id, isFollowing)}
                  style={{
                    padding: "8px 16px",
                    borderRadius: "8px",
                    border: "none",
                    background: isFollowing ? "#eee" : "linear-gradient(135deg, #4facfe, #00f2fe)",
                    color: isFollowing ? "#333" : "#fff",
                    fontWeight: "bold",
                    cursor: "pointer",
                  }}
                >
                  {isFollowing ? "Unfollow" : "Follow"}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
