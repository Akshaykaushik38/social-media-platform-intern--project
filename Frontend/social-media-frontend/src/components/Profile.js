import { useEffect, useState } from "react";

const API_BASE = process.env.REACT_APP_API_BASE || "http://localhost:5050";

export default function Profile() {
  const [user, setUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editBio, setEditBio] = useState("");

  const fetchProfile = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      const userRes = await fetch(`${API_BASE}/api/users/profile`, {
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      });

      if (!userRes.ok) throw new Error(`Failed to fetch user profile: ${userRes.status}`);

      const userData = await userRes.json();
      userData.followers = userData.followers || [];
      userData.following = userData.following || [];

      setUser(userData);
      setEditBio(userData.bio || "");

      if (userData._id) {
        const postsRes = await fetch(`${API_BASE}/api/posts/user/${userData._id}`, {
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        });

        setPosts(postsRes.ok ? await postsRes.json() : []);
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
    } finally {
      setLoading(false);
    }
  };

  const updateBio = async () => {
    const token = localStorage.getItem("token");
    try {
      const response = await fetch(`${API_BASE}/api/users/update-bio`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ bio: editBio }),
      });

      if (response.ok) {
        const updatedUser = await response.json();
        setUser(updatedUser);
        setIsEditing(false);
      }
    } catch (error) {
      console.error("Error updating bio:", error);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  if (loading) return <p style={{ textAlign: "center" }}>Loading profile...</p>;
  if (!user) return <p style={{ textAlign: "center", color: "red" }}>Please log in to view your profile.</p>;

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f0f2f5",
        display: "flex",
        justifyContent: "center",
        padding: "40px 20px",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <div
        style={{
          background: "#fff",
          padding: "30px",
          borderRadius: "20px",
          boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
          width: "100%",
          maxWidth: "600px",
        }}
      >
        {/* Header */}
        <h2
          style={{
            textAlign: "center",
            marginBottom: "20px",
            fontSize: "26px",
            fontWeight: "bold",
            color: "#333",
          }}
        >
          👤 {user.username}'s Profile
        </h2>

        {/* Info */}
        <p><b>Email:</b> {user.email}</p>

        <div style={{ margin: "15px 0" }}>
          <b>Bio:</b>{" "}
          {isEditing ? (
            <div style={{ marginTop: "10px" }}>
              <textarea
                value={editBio}
                onChange={(e) => setEditBio(e.target.value)}
                style={{
                  width: "100%",
                  padding: "12px",
                  borderRadius: "10px",
                  border: "1px solid #ccc",
                  fontSize: "14px",
                  resize: "none",
                }}
              />
              <div style={{ marginTop: "10px", display: "flex", gap: "10px" }}>
                <button
                  onClick={updateBio}
                  style={{
                    flex: 1,
                    padding: "10px",
                    borderRadius: "10px",
                    border: "none",
                    background: "linear-gradient(135deg, #4facfe, #00f2fe)",
                    color: "#fff",
                    fontWeight: "bold",
                    cursor: "pointer",
                  }}
                >
                  Save
                </button>
                <button
                  onClick={() => setIsEditing(false)}
                  style={{
                    flex: 1,
                    padding: "10px",
                    borderRadius: "10px",
                    border: "1px solid #ccc",
                    background: "#f9f9f9",
                    cursor: "pointer",
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <>
              {user.bio || <span style={{ color: "#888" }}>No bio yet</span>}{" "}
              <button
                onClick={() => setIsEditing(true)}
                style={{
                  marginLeft: "10px",
                  padding: "6px 12px",
                  borderRadius: "8px",
                  border: "none",
                  background: "#eee",
                  cursor: "pointer",
                }}
              >
                Edit
              </button>
            </>
          )}
        </div>

        {/* Stats */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-around",
            margin: "20px 0",
            padding: "15px",
            borderRadius: "12px",
            background: "#fafafa",
            boxShadow: "inset 0 2px 6px rgba(0,0,0,0.05)",
          }}
        >
          <div><b>{posts.length}</b><br />Posts</div>
          <div><b>{user.followers.length}</b><br />Followers</div>
          <div><b>{user.following.length}</b><br />Following</div>
        </div>

        {/* Posts */}
        <h3 style={{ marginBottom: "15px", color: "#333" }}>📸 Your Posts</h3>
        {posts.length === 0 ? (
          <p style={{ textAlign: "center", color: "#666" }}>No posts yet.</p>
        ) : (
          <div style={{ display: "grid", gap: "15px" }}>
            {posts.map((post) => (
              <div
                key={post._id}
                style={{
                  background: "#fff",
                  borderRadius: "12px",
                  padding: "15px",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                }}
              >
                {post.image && (
                  <img
                    src={post.image}
                    alt="Post"
                    style={{
                      width: "100%",
                      borderRadius: "10px",
                      marginBottom: "10px",
                    }}
                  />
                )}
                <p style={{ margin: "0", color: "#444" }}>{post.caption}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
