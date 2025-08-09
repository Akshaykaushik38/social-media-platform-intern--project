import { useEffect, useState } from "react";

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
        setError("No authentication token found. Please log in again.");
        setLoading(false);
        return;
      }

      // Updated headers with Bearer format
      const authHeaders = {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      };

      console.log('Fetching posts with token...');

      // Step 1: Get current user to get following list
      const userRes = await fetch("http://localhost:5050/api/users/profile", {
        headers: authHeaders,
      });

      if (!userRes.ok) {
        throw new Error(`Failed to fetch user profile: ${userRes.status}`);
      }

      const userData = await userRes.json();
      
      // Safely handle following array
      const followingIds = (userData.following || []).map(id => id.toString());
      followingIds.push(userData._id.toString()); // Include own posts

      console.log('Following IDs:', followingIds);

      // Step 2: Get all posts - with proper authorization header
      const res = await fetch("http://localhost:5050/api/posts/getallposts", {
        headers: authHeaders,
      });
      
      if (!res.ok) {
        throw new Error(`Failed to fetch posts: ${res.status}`);
      }
      
      const allPosts = await res.json();
      console.log('All posts fetched:', allPosts.length);

      // Step 3: Filter posts from followed users (Week 5 requirement)
      const filteredPosts = allPosts.filter(post =>
        followingIds.includes(post.user._id.toString())
      );
      
      console.log('Filtered posts:', filteredPosts.length);
      setPosts(filteredPosts);

      // Step 4: Fetch comments for filtered posts
      const allComments = {};
      for (const post of filteredPosts) {
        try {
          const commentRes = await fetch(`http://localhost:5050/api/comments/${post._id}`);
          if (commentRes.ok) {
            const commentData = await commentRes.json();
            allComments[post._id] = commentData;
          } else {
            allComments[post._id] = []; // Empty array if comments fail to load
          }
        } catch (err) {
          console.warn(`Failed to fetch comments for post ${post._id}:`, err);
          allComments[post._id] = [];
        }
      }
      setComments(allComments);
      
    } catch (err) {
      console.error("Error fetching posts:", err);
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
    try {
      const response = await fetch(`http://localhost:5050/api/posts/${postId}/like`, {
        method: "POST",
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
      });
      
      if (response.ok) {
        fetchPosts(); // Refresh posts to update like count
      } else {
        console.error('Failed to like post:', response.status);
      }
    } catch (err) {
      console.error("Like error:", err);
    }
  };

  const handleCommentSubmit = async (postId) => {
    const token = localStorage.getItem("token");
    const content = commentText[postId];
    
    if (!content || !content.trim()) {
      alert("Please enter a comment!");
      return;
    }
    
    try {
      const res = await fetch(`http://localhost:5050/api/comments/${postId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ content: content.trim() }),
      });

      if (res.ok) {
        alert("✅ Comment added!");
        setCommentText((prev) => ({ ...prev, [postId]: "" }));
        fetchPosts(); // Refresh to show new comment
      } else {
        throw new Error(`Failed to add comment: ${res.status}`);
      }
    } catch (err) {
      console.error("Comment error:", err);
      alert("❌ Failed to add comment");
    }
  };

  if (loading) {
    return (
      <div style={{ 
        textAlign: "center", 
        padding: "50px",
        fontFamily: "Arial, sans-serif"
      }}>
        <p>Loading feed...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ 
        textAlign: "center", 
        padding: "50px",
        fontFamily: "Arial, sans-serif",
        color: "red"
      }}>
        <p>Error: {error}</p>
        <button 
          onClick={fetchPosts}
          style={{
            padding: "10px 20px",
            marginTop: "10px",
            backgroundColor: "#4CAF50",
            color: "white",
            border: "none",
            borderRadius: "5px",
            cursor: "pointer"
          }}
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div style={{ 
      width: "100%", 
      minHeight: "100vh",
      fontFamily: "Arial, sans-serif",
      backgroundColor: "#f5f5f5",
      padding: "0"
    }}>
      <h2 style={{ 
        textAlign: "center", 
        marginBottom: "30px", 
        padding: "20px 0",
        backgroundColor: "white",
        margin: "0 0 20px 0",
        boxShadow: "0 2px 4px rgba(0,0,0,0.1)"
      }}>📸 Social Feed</h2>
      
      {posts.length === 0 ? (
        <div style={{ textAlign: "center", color: "#999", padding: "50px" }}>
          <p>No posts found.</p>
          <p style={{ fontSize: "14px", marginTop: "10px" }}>
            Try following some users to see their posts in your feed!
          </p>
        </div>
      ) : (
        <div style={{ 
          display: "flex",
          flexDirection: "column",
          gap: "20px", 
          padding: "0 20px",
          maxWidth: "800px",
          margin: "0 auto"
        }}>
          {posts.map((post) => (
            <div
              key={post._id}
              style={{
                backgroundColor: "#fff",
                border: "1px solid #ddd",
                borderRadius: "12px",
                padding: "20px",
                boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                transition: "transform 0.2s ease",
              }}
              onMouseEnter={(e) => e.currentTarget.style.transform = "translateY(-2px)"}
              onMouseLeave={(e) => e.currentTarget.style.transform = "translateY(0)"}
            >
              <p style={{ fontWeight: "bold", fontSize: "18px", marginBottom: "12px", color: "#333" }}>
                {post.caption}
              </p>
              
              {post.image && (
                <img
                  src={post.image}
                  alt="Post"
                  style={{ 
                    width: "100%", 
                    borderRadius: "8px", 
                    marginBottom: "15px",
                    objectFit: "cover",
                    maxHeight: "400px"
                  }}
                />
              )}
              
              <p style={{ fontSize: "14px", color: "#666", marginBottom: "15px" }}>
                👤 Posted by: {post.user?.username || 'Unknown User'}
              </p>

              <div style={{ marginBottom: "15px" }}>
                <button
                  onClick={() => handleLike(post._id)}
                  style={{
                    background: "#ffefef",
                    border: "1px solid #ffc0cb",
                    padding: "8px 16px",
                    borderRadius: "8px",
                    cursor: "pointer",
                    fontSize: "14px",
                    fontWeight: "500",
                    transition: "all 0.2s ease",
                  }}
                  onMouseEnter={(e) => e.target.style.backgroundColor = "#ffe0e0"}
                  onMouseLeave={(e) => e.target.style.backgroundColor = "#ffefef"}
                >
                  ❤️ {(post.likes || []).length} Like{(post.likes || []).length !== 1 ? 's' : ''}
                </button>
              </div>

              <div style={{ marginBottom: "15px", display: "flex", gap: "10px" }}>
                <input
                  type="text"
                  placeholder="Add a comment..."
                  value={commentText[post._id] || ""}
                  onChange={(e) => setCommentText({ ...commentText, [post._id]: e.target.value })}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      handleCommentSubmit(post._id);
                    }
                  }}
                  style={{
                    flex: "1",
                    padding: "10px",
                    borderRadius: "8px",
                    border: "1px solid #ddd",
                    fontSize: "14px",
                  }}
                />
                <button
                  onClick={() => handleCommentSubmit(post._id)}
                  style={{
                    padding: "10px 16px",
                    borderRadius: "8px",
                    backgroundColor: "#4CAF50",
                    color: "white",
                    border: "none",
                    cursor: "pointer",
                    fontSize: "14px",
                    fontWeight: "500",
                    transition: "background-color 0.2s ease",
                  }}
                  onMouseEnter={(e) => e.target.style.backgroundColor = "#45a049"}
                  onMouseLeave={(e) => e.target.style.backgroundColor = "#4CAF50"}
                >
                  Comment
                </button>
              </div>

              <div>
                <strong style={{ color: "#333", fontSize: "15px" }}>💬 Comments:</strong>
                {!comments[post._id] || comments[post._id].length === 0 ? (
                  <p style={{ fontSize: "13px", color: "#aaa", marginTop: "8px" }}>No comments yet.</p>
                ) : (
                  <div style={{ marginTop: "10px" }}>
                    {comments[post._id].map((c) => (
                      <p key={c._id} style={{ 
                        fontSize: "14px", 
                        margin: "8px 0", 
                        padding: "8px",
                        backgroundColor: "#f8f9fa",
                        borderRadius: "6px",
                        borderLeft: "3px solid #4CAF50"
                      }}>
                        <strong style={{ color: "#4CAF50" }}>
                          {c.user?.username || 'Unknown User'}
                        </strong>: {c.content}
                      </p>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}