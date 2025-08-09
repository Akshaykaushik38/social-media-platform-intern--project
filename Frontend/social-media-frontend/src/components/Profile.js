import { useEffect, useState } from "react";

export default function Profile() {
  const [user, setUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editBio, setEditBio] = useState("");

  const fetchProfile = async () => {
    const token = localStorage.getItem("token");
    
    console.log('Token found:', !!token);
    
    if (!token) {
      console.log("No authentication token found. Please log in again.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      // Get logged-in user's profile
      const userRes = await fetch("http://localhost:5050/api/users/profile", {
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
      });

      if (!userRes.ok) {
        throw new Error(`Failed to fetch user profile: ${userRes.status}`);
      }

      const userData = await userRes.json();
      
      // Ensure followers and following arrays exist
      userData.followers = userData.followers || [];
      userData.following = userData.following || [];
      
      setUser(userData);
      setEditBio(userData.bio || "");

      // Get posts by this user
      if (userData._id) {
        const postsRes = await fetch(`http://localhost:5050/api/posts/user/${userData._id}`);
        
        if (postsRes.ok) {
          const userPosts = await postsRes.json();
          setPosts(Array.isArray(userPosts) ? userPosts : []);
        } else {
          console.warn("Failed to fetch user posts");
          setPosts([]);
        }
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
      const response = await fetch("http://localhost:5050/api/users/update-bio", {
        method: "PUT",
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ bio: editBio })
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

  if (loading) {
    return (
      <div style={{ 
        display: "flex", 
        justifyContent: "center", 
        alignItems: "center", 
        height: "50vh" 
      }}>
        <div style={{ textAlign: "center" }}>
          <div style={{
            width: "40px",
            height: "40px",
            border: "4px solid #f3f3f3",
            borderTop: "4px solid #007bff",
            borderRadius: "50%",
            animation: "spin 1s linear infinite",
            margin: "0 auto 10px"
          }}></div>
          <p style={{ color: "#666" }}>Loading profile...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div style={{ 
        textAlign: "center", 
        padding: "40px",
        color: "#666" 
      }}>
        Failed to load profile
      </div>
    );
  }

  return (
    <div style={{ 
      maxWidth: "600px", 
      margin: "0 auto", 
      fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
      padding: "20px",
      backgroundColor: "#f8f9fa",
      minHeight: "100vh"
    }}>
      {/* Header Card */}
      <div style={{
        backgroundColor: "white",
        borderRadius: "20px",
        padding: "30px",
        marginBottom: "20px",
        boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
        textAlign: "center",
        position: "relative"
      }}>
        {/* Cover Background */}
        <div style={{
          position: "absolute",
          top: "0",
          left: "0",
          right: "0",
          height: "120px",
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          borderRadius: "20px 20px 0 0",
          zIndex: "1"
        }}></div>

        {/* Avatar */}
        <div style={{
          position: "relative",
          zIndex: "2",
          paddingTop: "60px"
        }}>
          <div style={{
            width: "120px",
            height: "120px",
            borderRadius: "50%",
            background: "linear-gradient(135deg, #ff6b6b, #feca57, #48dbfb, #ff9ff3)",
            padding: "4px",
            margin: "0 auto 20px",
            boxShadow: "0 8px 25px rgba(0,0,0,0.15)"
          }}>
            <div style={{
              width: "100%",
              height: "100%",
              borderRadius: "50%",
              backgroundColor: "white",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "48px",
              fontWeight: "bold",
              color: "#667eea"
            }}>
              {user.username.charAt(0).toUpperCase()}
            </div>
          </div>

          {/* Username */}
          <h1 style={{
            margin: "0 0 10px 0",
            fontSize: "28px",
            fontWeight: "700",
            color: "#2c3e50",
            letterSpacing: "-0.5px"
          }}>
            @{user.username}
          </h1>

          {/* Email */}
          <p style={{
            margin: "0 0 20px 0",
            color: "#7f8c8d",
            fontSize: "16px"
          }}>
            {user.email}
          </p>

          {/* Bio Section */}
          <div style={{
            backgroundColor: "#f8f9fa",
            borderRadius: "12px",
            padding: "20px",
            margin: "20px 0",
            textAlign: "left"
          }}>
            <div style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "12px"
            }}>
              <h3 style={{
                margin: "0",
                fontSize: "18px",
                color: "#2c3e50",
                fontWeight: "600"
              }}>
                📝 Bio
              </h3>
              <button
                onClick={() => setIsEditing(!isEditing)}
                style={{
                  background: "none",
                  border: "1px solid #dee2e6",
                  borderRadius: "8px",
                  padding: "6px 12px",
                  cursor: "pointer",
                  fontSize: "12px",
                  color: "#6c757d",
                  fontWeight: "500",
                  transition: "all 0.2s ease"
                }}
                onMouseEnter={(e) => {
                  e.target.style.backgroundColor = "#e9ecef";
                  e.target.style.borderColor = "#adb5bd";
                }}
                onMouseLeave={(e) => {
                  e.target.style.backgroundColor = "transparent";
                  e.target.style.borderColor = "#dee2e6";
                }}
              >
                {isEditing ? "Cancel" : "Edit"}
              </button>
            </div>

            {isEditing ? (
              <div>
                <textarea
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  placeholder="Tell us about yourself..."
                  style={{
                    width: "100%",
                    minHeight: "80px",
                    padding: "12px",
                    border: "2px solid #e9ecef",
                    borderRadius: "8px",
                    fontSize: "14px",
                    fontFamily: "inherit",
                    resize: "vertical",
                    outline: "none",
                    transition: "border-color 0.2s ease"
                  }}
                  onFocus={(e) => e.target.style.borderColor = "#007bff"}
                  onBlur={(e) => e.target.style.borderColor = "#e9ecef"}
                />
                <div style={{
                  display: "flex",
                  gap: "8px",
                  marginTop: "10px",
                  justifyContent: "flex-end"
                }}>
                  <button
                    onClick={updateBio}
                    style={{
                      backgroundColor: "#28a745",
                      color: "white",
                      border: "none",
                      padding: "8px 16px",
                      borderRadius: "6px",
                      cursor: "pointer",
                      fontSize: "13px",
                      fontWeight: "500",
                      transition: "background-color 0.2s ease"
                    }}
                    onMouseEnter={(e) => e.target.style.backgroundColor = "#218838"}
                    onMouseLeave={(e) => e.target.style.backgroundColor = "#28a745"}
                  >
                    Save
                  </button>
                </div>
              </div>
            ) : (
              <p style={{
                margin: "0",
                color: user.bio ? "#495057" : "#adb5bd",
                fontSize: "15px",
                lineHeight: "1.5",
                fontStyle: user.bio ? "normal" : "italic"
              }}>
                {user.bio || "No bio added yet. Click edit to add one!"}
              </p>
            )}
          </div>

          {/* Stats */}
          <div style={{
            display: "flex",
            justifyContent: "center",
            gap: "40px",
            margin: "25px 0"
          }}>
            <div style={{ textAlign: "center" }}>
              <div style={{
                fontSize: "24px",
                fontWeight: "bold",
                color: "#e74c3c",
                marginBottom: "4px"
              }}>
                {user.followers?.length || 0}
              </div>
              <div style={{
                fontSize: "14px",
                color: "#7f8c8d",
                fontWeight: "500"
              }}>
                Followers
              </div>
            </div>
            <div style={{ textAlign: "center" }}>
              <div style={{
                fontSize: "24px",
                fontWeight: "bold",
                color: "#3498db",
                marginBottom: "4px"
              }}>
                {user.following?.length || 0}
              </div>
              <div style={{
                fontSize: "14px",
                color: "#7f8c8d",
                fontWeight: "500"
              }}>
              Following
              </div>
            </div>
            <div style={{ textAlign: "center" }}>
              <div style={{
                fontSize: "24px",
                fontWeight: "bold",
                color: "#f39c12",
                marginBottom: "4px"
              }}>
                {posts.length}
              </div>
              <div style={{
                fontSize: "14px",
                color: "#7f8c8d",
                fontWeight: "500"
              }}>
                Posts
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Posts Section */}
      <div style={{
        backgroundColor: "white",
        borderRadius: "16px",
        padding: "25px",
        boxShadow: "0 4px 20px rgba(0,0,0,0.08)"
      }}>
        <h2 style={{
          margin: "0 0 20px 0",
          fontSize: "22px",
          fontWeight: "600",
          color: "#2c3e50",
          display: "flex",
          alignItems: "center",
          gap: "8px"
        }}>
          📝 Posts by @{user.username}
        </h2>

        {posts.length === 0 ? (
          <div style={{
            textAlign: "center",
            padding: "40px 20px",
            color: "#adb5bd"
          }}>
            <div style={{
              fontSize: "48px",
              marginBottom: "16px"
            }}>
              📝
            </div>
            <p style={{
              margin: "0",
              fontSize: "16px",
              fontStyle: "italic"
            }}>
              No posts yet. Start sharing your thoughts!
            </p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            {posts.map((post) => (
              <div
                key={post._id}
                style={{
                  border: "1px solid #e9ecef",
                  borderRadius: "12px",
                  padding: "20px",
                  backgroundColor: "#fdfdfd",
                  transition: "all 0.2s ease"
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = "#dee2e6";
                  e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.06)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = "#e9ecef";
                  e.currentTarget.style.boxShadow = "none";
                }}
              >
                <p style={{
                  margin: "0 0 12px 0",
                  fontSize: "16px",
                  lineHeight: "1.5",
                  color: "#2c3e50"
                }}>
                  {post.content}
                </p>
                
                {post.image && (
                  <img
                    src={post.image}
                    alt="Post"
                    style={{
                      width: "100%",
                      maxHeight: "400px",
                      objectFit: "cover",
                      borderRadius: "8px",
                      marginTop: "12px"
                    }}
                  />
                )}
                
                <div style={{
                  marginTop: "12px",
                  fontSize: "13px",
                  color: "#6c757d",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center"
                }}>
                  <span>
                    {new Date(post.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </span>
                  <div style={{ display: "flex", gap: "15px" }}>
                    <span>❤️ {post.likes?.length || 0}</span>
                    <span>💬 {post.comments?.length || 0}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* CSS Animation */}
      <style jsx>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}