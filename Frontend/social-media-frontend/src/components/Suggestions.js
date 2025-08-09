import { useEffect, useState } from "react";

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
      console.log("🔄 Fetching user data...");
      
      // Fetch current user
      const res1 = await fetch("http://localhost:5050/api/users/profile", {
        headers: { 
          Authorization: `Bearer ${token}`,  // ✅ Added Bearer prefix
          'Content-Type': 'application/json'
        },
      });

      if (!res1.ok) {
        throw new Error(`Profile fetch failed: ${res1.status} ${res1.statusText}`);
      }

      const user = await res1.json();
      console.log("✅ Current user loaded:", user.username);
      
      setCurrentUser(user);
      setFollowing(user.following?.map((id) => id.toString()) || []);

      // Fetch all users
      const res2 = await fetch("http://localhost:5050/api/users/all", {
        headers: { 
          Authorization: `Bearer ${token}`,  // ✅ Added Bearer prefix
          'Content-Type': 'application/json'
        },
      });

      if (!res2.ok) {
        throw new Error(`Users fetch failed: ${res2.status} ${res2.statusText}`);
      }

      const users = await res2.json();
      console.log("✅ All users loaded:", users.length);
      
      const filteredUsers = users.filter((u) => u._id !== user._id);
      setAllUsers(filteredUsers);
      
      console.log("✅ Filtered users:", filteredUsers.length);
      
    } catch (err) {
      console.error("❌ Error loading users:", err);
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
      console.log(`🔄 ${endpoint}ing user ${targetId}...`);
      
      const response = await fetch(`http://localhost:5050/api/users/${targetId}/${endpoint}`, {
        method: "POST",
        headers: { 
          Authorization: `Bearer ${token}`,  // ✅ Added Bearer prefix
          'Content-Type': 'application/json'
        },
      });

      const data = await response.json();
      
      if (response.ok) {
        const action = isFollowing ? "unfollowed" : "followed";
        console.log(`✅ User ${action} successfully`);
        await fetchUsers(); // Refresh the data
      } else {
        console.error("❌ Follow Error:", data.msg || data.error);
        alert("❌ " + (data.msg || data.error || "Failed to follow/unfollow"));
      }
    } catch (err) {
      console.error("❌ Follow error:", err);
      alert("❌ Failed to follow/unfollow user: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Show loading state
  if (loading && !currentUser) {
    return (
      <div style={{ 
        maxWidth: "480px", 
        margin: "auto", 
        textAlign: "center",
        padding: "40px"
      }}>
        <p>🔄 Loading users...</p>
      </div>
    );
  }

  // Show error state
  if (error) {
    return (
      <div style={{ 
        maxWidth: "480px", 
        margin: "auto", 
        textAlign: "center",
        padding: "40px"
      }}>
        <div style={{
          backgroundColor: "#ffe6e6",
          padding: "20px",
          borderRadius: "10px",
          border: "1px solid #ff9999"
        }}>
          <p style={{ color: "#d00", margin: "0" }}>❌ {error}</p>
          <button 
            onClick={fetchUsers}
            style={{
              marginTop: "10px",
              padding: "8px 16px",
              backgroundColor: "#007bff",
              color: "white",
              border: "none",
              borderRadius: "5px",
              cursor: "pointer"
            }}
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ 
      maxWidth: "480px", 
      margin: "auto", 
      fontFamily: "Arial, sans-serif",
      padding: "20px"
    }}>
      <h3 style={{ 
        textAlign: "center", 
        marginBottom: "25px",
        color: "#333",
        fontSize: "24px"
      }}>
        👥 Suggested Users
      </h3>

      {/* Current User Info */}
      {currentUser && (
        <div style={{
          backgroundColor: "#f0f8ff",
          padding: "15px",
          borderRadius: "10px",
          marginBottom: "20px",
          textAlign: "center",
          border: "1px solid #e0e0e0"
        }}>
          <p style={{ margin: "0", fontSize: "14px", color: "#666" }}>
            <strong>@{currentUser.username}</strong> • 
            Following: <span style={{color: "#28a745"}}>{currentUser.following?.length || 0}</span> • 
            Followers: <span style={{color: "#007bff"}}>{currentUser.followers?.length || 0}</span>
          </p>
        </div>
      )}

      {/* Users List */}
      {allUsers.length === 0 ? (
        <p style={{ 
          textAlign: "center", 
          color: "#999",
          fontSize: "16px",
          marginTop: "40px"
        }}>
          No users found to follow.
        </p>
      ) : (
        <div>
          {allUsers.map((user) => {
            const isFollowing = following.includes(user._id);
            return (
              <div
                key={user._id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "15px 20px",
                  marginBottom: "12px",
                  backgroundColor: "#fff",
                  border: "1px solid #e0e0e0",
                  borderRadius: "12px",
                  boxShadow: "0 2px 4px rgba(0,0,0,0.05)",
                  transition: "transform 0.2s ease"
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-2px)";
                  e.currentTarget.style.boxShadow = "0 4px 8px rgba(0,0,0,0.1)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = "0 2px 4px rgba(0,0,0,0.05)";
                }}
              >
                <div style={{ flex: 1 }}>
                  <div style={{ 
                    fontWeight: "bold", 
                    fontSize: "16px",
                    color: "#333",
                    marginBottom: "4px"
                  }}>
                    @{user.username}
                  </div>
                  <div style={{ 
                    fontSize: "13px", 
                    color: "#666",
                    marginBottom: "4px"
                  }}>
                    {user.email}
                  </div>
                  <div style={{ 
                    fontSize: "12px", 
                    color: "#888"
                  }}>
                    {user.bio || "No bio available"} • 
                    Followers: {user.followers?.length || 0}
                  </div>
                </div>
                
                <button
                  onClick={() => handleFollow(user._id, isFollowing)}
                  disabled={loading}
                  style={{
                    backgroundColor: isFollowing ? "#dc3545" : "#28a745",
                    color: "white",
                    border: "none",
                    padding: "8px 16px",
                    borderRadius: "8px",
                    cursor: loading ? "not-allowed" : "pointer",
                    fontSize: "14px",
                    fontWeight: "bold",
                    minWidth: "90px",
                    transition: "all 0.2s ease",
                    opacity: loading ? 0.7 : 1
                  }}
                  onMouseEnter={(e) => {
                    if (!loading) {
                      e.target.style.transform = "scale(1.05)";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!loading) {
                      e.target.style.transform = "scale(1)";
                    }
                  }}
                >
                  {loading ? "..." : (isFollowing ? "Unfollow" : "Follow")}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}