import { useEffect, useState } from "react";
import { API_BASE } from "./api";

export default function Feed() {
  const [posts, setPosts] = useState([]);
  const [commentText, setCommentText] = useState({});
  const [comments, setComments] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      setError(null);

      const token = localStorage.getItem("token");
      if (!token) {
        setError("Please log in to see posts.");
        setLoading(false);
        return;
      }

      const res = await fetch(`${API_BASE}/posts/getallposts`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error(`Failed to fetch posts: ${res.status}`);
      const postsData = await res.json();
      setPosts(postsData);

      // Fetch comments for each post
      const allComments = {};
      for (const post of postsData) {
        try {
          const commentRes = await fetch(`${API_BASE}/comments/${post._id}`);
          allComments[post._id] = commentRes.ok ? await commentRes.json() : [];
        } catch {
          allComments[post._id] = [];
        }
      }
      setComments(allComments);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const handleLike = async (postId) => {
    const token = localStorage.getItem("token");
    await fetch(`${API_BASE}/posts/${postId}/like`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    });
    fetchPosts();
  };

  const handleCommentSubmit = async (postId) => {
    const token = localStorage.getItem("token");
    const content = commentText[postId];
    if (!content?.trim()) return alert("Please enter a comment!");

    await fetch(`${API_BASE}/comments/${postId}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ content: content.trim() }),
    });

    setCommentText((prev) => ({ ...prev, [postId]: "" }));
    fetchPosts();
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f0f2f5",
        padding: "30px 15px",
        display: "flex",
        justifyContent: "center",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <div style={{ width: "100%", maxWidth: "600px" }}>
        {loading && <p style={{ textAlign: "center" }}>Loading posts...</p>}
        {error && <p style={{ color: "red", textAlign: "center" }}>{error}</p>}
        {!loading && posts.length === 0 && (
          <p style={{ textAlign: "center", color: "#555" }}>No posts found.</p>
        )}

        {posts.map((post) => (
          <div
            key={post._id}
            style={{
              background: "rgba(255, 255, 255, 0.95)",
              borderRadius: "20px",
              padding: "20px",
              marginBottom: "25px",
              boxShadow: "0 10px 25px rgba(0,0,0,0.1)",
              border: "1px solid rgba(255,255,255,0.2)",
            }}
          >
            {/* User */}
            <h3 style={{ margin: "0 0 10px", color: "#333" }}>
              {post.user?.username || "Unknown User"}
            </h3>

            {/* Caption */}
            <p style={{ margin: "0 0 15px", color: "#555" }}>{post.caption}</p>

            {/* Image */}
            {post.image && (
              <img
                src={post.image}
                alt="post"
                style={{
                  width: "100%",
                  borderRadius: "12px",
                  marginBottom: "15px",
                  objectFit: "cover",
                  maxHeight: "400px",
                }}
              />
            )}

            {/* Like Button */}
            <button
              onClick={() => handleLike(post._id)}
              style={{
                padding: "10px 16px",
                borderRadius: "12px",
                border: "none",
                background: "#555",
                color: "white",
                fontWeight: "bold",
                cursor: "pointer",
                transition: "all 0.3s ease",
                marginBottom: "15px",
              }}
              onMouseEnter={(e) => {
                e.target.style.transform = "translateY(-2px)";
                e.target.style.boxShadow = "#333";
              }}
              onMouseLeave={(e) => {
                e.target.style.transform = "translateY(0)";
                e.target.style.boxShadow = "none";
              }}
            >
              ❤️ {post.likes?.length || 0}
            </button>

            {/* Comments */}
            <div>
              <h4 style={{ marginBottom: "10px", color: "#333" }}>Comments</h4>
              {comments[post._id]?.map((c) => (
                <p key={c._id} style={{ fontSize: "14px", margin: "4px 0" }}>
                  <b>{c.user?.username || "Anon"}:</b> {c.content}
                </p>
              ))}

              <input
                type="text"
                placeholder="Write a comment..."
                value={commentText[post._id] || ""}
                onChange={(e) =>
                  setCommentText((prev) => ({
                    ...prev,
                    [post._id]: e.target.value,
                  }))
                }
                style={{
                  width: "95%",
                  padding: "12px 14px",
                  borderRadius: "12px",
                  border: "2px solid #e1e5e9",
                  marginTop: "10px",
                  fontSize: "14px",
                  outline: "none",
                }}
              />
              <button
                onClick={() => handleCommentSubmit(post._id)}
                style={{
                  marginTop: "8px",
                  padding: "10px 16px",
                  borderRadius: "12px",
                  border: "none",
                  background: "#555",
                  color: "white",
                  fontWeight: "bold",
                  cursor: "pointer",
                  transition: "all 0.3s ease",
                }}
              >
                Post
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
